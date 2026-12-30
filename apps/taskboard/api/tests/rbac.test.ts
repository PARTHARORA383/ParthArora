import "dotenv/config"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { after, before, describe, it } from "node:test"
import { and, eq, inArray } from "drizzle-orm"
import ApiError from "../src/common/utils/error.js"
import { createDb, type Db } from "../src/db/index.js"
import { taskboardInvitesTable, taskboardMembersTable, user as userTable } from "../src/db/schema.js"
import type { Bindings } from "../src/common/types/app.js"
import CategoryService from "../src/taskboard/category/category.service.js"
import NotesService from "../src/taskboard/notes/notes.service.js"
import { can, permissionsFor, ROLES, type Role } from "../src/taskboard/access.js"
import MemberService, { hashToken, MAX_PENDING_INVITES_PER_TASKBOARD } from "../src/taskboard/member.service.js"
import { acceptInviteSchema, inviteSchema, updateMemberSchema } from "../src/taskboard/member.types.js"
import TaskboardService from "../src/taskboard/taskboard.service.js"

describe("Permission map", () => {
    it("gives each role exactly the agreed actions", () => {
        const expected: Record<Role, string[]> = {
            owner: ["board.view", "board.rename", "board.delete", "members.manage", "category.manage", "note.manage"],
            admin: ["board.view", "category.manage", "note.manage"],
            contributor: ["board.view"],
        }
        for (const role of ROLES) assert.deepEqual([...permissionsFor(role)].sort(), [...expected[role]].sort(), role)
        assert.equal(can("admin", "members.manage"), false)
        assert.equal(can("contributor", "note.manage"), false)
        assert.equal(can("owner", "board.delete"), true)
    })
})

describe("Invite schemas", () => {
    it("normalizes the email and only allows admin or contributor", () => {
        assert.equal(inviteSchema.parse({ email: "  Jatin@Example.COM ", role: "admin" }).email, "jatin@example.com")
        assert.equal(inviteSchema.safeParse({ email: "nope", role: "admin" }).success, false)
        assert.equal(inviteSchema.safeParse({ email: "a@b.co", role: "owner" }).success, false)
        assert.equal(updateMemberSchema.safeParse({ role: "owner" }).success, false)
        assert.equal(acceptInviteSchema.safeParse({ token: "short" }).success, false)
    })
})

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL)

describe("Roles on a taskboard (integration)", { skip: !hasDatabaseUrl }, () => {
    let db: Db
    let client: Awaited<ReturnType<typeof createDb>>["client"]
    const tag = randomUUID()
    const ids = {
        owner: `rbac-owner-${tag}`,
        admin: `rbac-admin-${tag}`,
        contributor: `rbac-contrib-${tag}`,
        stranger: `rbac-stranger-${tag}`,
    }
    const email = (key: keyof typeof ids) => `${ids[key]}@example.test`
    // No RESEND_API_KEY / FRONTEND_URL: invites are created but no email goes out.
    const env = {} as Bindings
    let boardId: string
    let categoryId: string
    let noteId: string

    before(async () => {
        const conn = await createDb(process.env.DATABASE_URL!)
        db = conn.db
        client = conn.client
        await db.insert(userTable).values((Object.keys(ids) as (keyof typeof ids)[]).map((key) => ({ id: ids[key], name: key, email: email(key) })))
        boardId = (await TaskboardService.createTaskboard(db, ids.owner, { name: "Roles" })).id
        await db.insert(taskboardMembersTable).values([
            { taskboardId: boardId, userId: ids.admin, role: "admin" },
            { taskboardId: boardId, userId: ids.contributor, role: "contributor" },
        ])
        const category = await CategoryService.createCategory(db, ids.owner, { title: "Work", position: 10, taskboardId: boardId })
        categoryId = category.id
        noteId = (await NotesService.createNote(db, ids.owner, { categoryId, title: "First", position: 1 } as never)).id
    })

    after(async () => {
        if (db) await db.delete(userTable).where(inArray(userTable.id, Object.values(ids)))
        if (client) await client.end()
    })

    async function rejects(promise: Promise<unknown>, status: number) {
        await assert.rejects(promise, (err) => err instanceof ApiError && err.status === status)
    }

    it("lets everyone on the board read it, and nobody else", async () => {
        for (const id of [ids.owner, ids.admin, ids.contributor]) {
            assert.equal((await TaskboardService.getTaskboard(db, id, boardId)).id, boardId)
            assert.ok((await CategoryService.getCategories(db, id, boardId)).length >= 3)
            assert.ok((await NotesService.getNotesByCategory(db, id, categoryId)).length >= 1)
        }
        await rejects(TaskboardService.getTaskboard(db, ids.stranger, boardId), 404)
        await rejects(CategoryService.getCategories(db, ids.stranger, boardId), 404)
        await rejects(NotesService.getNotesByCategory(db, ids.stranger, categoryId), 404)
    })

    it("lists shared boards with the caller's role and permissions", async () => {
        const forAdmin = (await TaskboardService.getTaskboards(db, ids.admin)).find((b) => b.id === boardId)
        assert.equal(forAdmin?.role, "admin")
        assert.deepEqual([...forAdmin!.permissions].sort(), [...permissionsFor("admin")].sort())
        const forContributor = (await TaskboardService.getTaskboards(db, ids.contributor)).find((b) => b.id === boardId)
        assert.equal(forContributor?.role, "contributor")
        assert.equal((await TaskboardService.getTaskboards(db, ids.stranger)).some((b) => b.id === boardId), false)
    })

    it("lets owner and admin create, edit, reorder and delete notes and categories", async () => {
        for (const id of [ids.owner, ids.admin]) {
            const note = await NotesService.createNote(db, id, { categoryId, title: `by ${id}`, position: 5 } as never)
            const edited = await NotesService.updateNote(db, id, note.id, { title: "edited", version: note.version } as never)
            assert.equal(edited.title, "edited")
            await NotesService.reorderNote(db, id, note.id, { nextPosition: 1 } as never)
            await NotesService.deleteNote(db, id, note.id)

            const category = await CategoryService.createCategory(db, id, { title: "Temp", position: 50, taskboardId: boardId })
            await CategoryService.updateCategory(db, id, category.id, { title: "Temp 2" })
            await CategoryService.deleteCategory(db, id, category.id)
        }
    })

    it("keeps a contributor read-only", async () => {
        const c = ids.contributor
        await rejects(NotesService.createNote(db, c, { categoryId, title: "no", position: 1 } as never), 403)
        await rejects(NotesService.updateNote(db, c, noteId, { title: "no", version: 1 } as never), 403)
        await rejects(NotesService.updateNote(db, c, noteId, { done: true, version: 1 } as never), 403)
        await rejects(NotesService.reorderNote(db, c, noteId, { nextPosition: 1 } as never), 403)
        await rejects(NotesService.deleteNote(db, c, noteId), 403)
        await rejects(CategoryService.createCategory(db, c, { title: "no", position: 99, taskboardId: boardId }), 403)
        await rejects(CategoryService.updateCategory(db, c, categoryId, { title: "no" }), 403)
        await rejects(CategoryService.deleteCategory(db, c, categoryId), 403)
    })

    it("hides the board from a stranger for every write too", async () => {
        const s = ids.stranger
        await rejects(NotesService.createNote(db, s, { categoryId, title: "x", position: 1 } as never), 404)
        await rejects(NotesService.deleteNote(db, s, noteId), 404)
        await rejects(CategoryService.updateCategory(db, s, categoryId, { title: "x" }), 404)
        await rejects(CategoryService.createCategory(db, s, { title: "x", position: 1, taskboardId: boardId }), 404)
    })

    it("lets only the owner rename or delete the board", async () => {
        await rejects(TaskboardService.updateTaskboard(db, ids.admin, boardId, { name: "Hacked" }), 403)
        await rejects(TaskboardService.updateTaskboard(db, ids.contributor, boardId, { name: "Hacked" }), 403)
        await rejects(TaskboardService.updateTaskboard(db, ids.stranger, boardId, { name: "Hacked" }), 404)
        await rejects(TaskboardService.deleteTaskboard(db, ids.admin, boardId), 403)
        await rejects(TaskboardService.deleteTaskboard(db, ids.stranger, boardId), 404)
        assert.equal((await TaskboardService.updateTaskboard(db, ids.owner, boardId, { name: "Roles" })).role, "owner")
    })

    it("lets only the owner see members, invite, change roles and remove", async () => {
        const result = await MemberService.getMembers(db, ids.owner, boardId)
        assert.deepEqual(result.members.map((m) => m.role).sort(), ["admin", "contributor", "owner"])

        for (const id of [ids.admin, ids.contributor]) {
            await rejects(MemberService.getMembers(db, id, boardId), 403)
            await rejects(MemberService.createInvite(db, env, { id, name: "x" }, boardId, { email: "a@b.co", role: "admin" }), 403)
            await rejects(MemberService.updateMemberRole(db, id, boardId, ids.contributor, { role: "admin" }), 403)
        }
        await rejects(MemberService.getMembers(db, ids.stranger, boardId), 404)
    })

    it("changes a role immediately, and never touches the owner", async () => {
        await MemberService.updateMemberRole(db, ids.owner, boardId, ids.admin, { role: "contributor" })
        await rejects(NotesService.createNote(db, ids.admin, { categoryId, title: "late", position: 1 } as never), 403)
        await MemberService.updateMemberRole(db, ids.owner, boardId, ids.admin, { role: "admin" })
        assert.ok(await NotesService.createNote(db, ids.admin, { categoryId, title: "again", position: 1 } as never))

        await rejects(MemberService.updateMemberRole(db, ids.owner, boardId, ids.owner, { role: "admin" }), 400)
        await rejects(MemberService.removeMember(db, ids.owner, boardId, ids.owner), 400)
        await rejects(MemberService.removeMember(db, ids.contributor, boardId, ids.admin), 403)
    })

    it("creates one live invite per address and refuses people already on the board", async () => {
        const first = await MemberService.createInvite(db, env, { id: ids.owner, name: "Owner" }, boardId, { email: "newbie@example.test", role: "contributor" })
        assert.equal(first.emailSent, false)
        await MemberService.createInvite(db, env, { id: ids.owner, name: "Owner" }, boardId, { email: "newbie@example.test", role: "admin" })
        const { invites } = await MemberService.getMembers(db, ids.owner, boardId)
        const forNewbie = invites.filter((i) => i.email === "newbie@example.test")
        assert.equal(forNewbie.length, 1)
        assert.equal(forNewbie[0]!.role, "admin")

        await rejects(MemberService.createInvite(db, env, { id: ids.owner, name: "Owner" }, boardId, { email: email("admin"), role: "admin" }), 400)

        await MemberService.revokeInvite(db, ids.owner, boardId, forNewbie[0]!.id)
        assert.equal((await MemberService.getMembers(db, ids.owner, boardId)).invites.some((i) => i.email === "newbie@example.test"), false)
        await rejects(MemberService.revokeInvite(db, ids.owner, boardId, forNewbie[0]!.id), 404)
    })

    it("caps pending invitations per board", async () => {
        const { invites } = await MemberService.getMembers(db, ids.owner, boardId)
        const room = MAX_PENDING_INVITES_PER_TASKBOARD - invites.length
        for (let i = 0; i < room; i++) {
            await db.insert(taskboardInvitesTable).values({
                taskboardId: boardId, email: `cap${i}-${tag}@example.test`, role: "contributor", tokenHash: `cap-${tag}-${i}`,
                // attributed to someone else so the owner's own hourly invite limit isn't what trips
                invitedBy: ids.admin, expiresAt: new Date(Date.now() + 86_400_000),
            })
        }
        await rejects(MemberService.createInvite(db, env, { id: ids.owner, name: "Owner" }, boardId, { email: "one-too-many@example.test", role: "contributor" }), 400)
        await db.delete(taskboardInvitesTable).where(eq(taskboardInvitesTable.taskboardId, boardId))
    })

    describe("accepting an invitation", () => {
        async function makeInvite(forEmail: string, role: "admin" | "contributor", opts: { expired?: boolean } = {}) {
            const token = `token-${randomUUID()}-${randomUUID()}`
            await db.insert(taskboardInvitesTable).values({
                taskboardId: boardId, email: forEmail, role, tokenHash: await hashToken(token), invitedBy: ids.owner,
                expiresAt: new Date(Date.now() + (opts.expired ? -1000 : 86_400_000)),
            })
            return token
        }

        it("adds the signed-in user with the invited role, once", async () => {
            const token = await makeInvite(email("stranger"), "contributor")
            const result = await MemberService.acceptInvite(db, { id: ids.stranger, email: email("stranger").toUpperCase() }, token)
            assert.equal(result.taskboardId, boardId)
            const [member] = await db.select().from(taskboardMembersTable).where(and(eq(taskboardMembersTable.taskboardId, boardId), eq(taskboardMembersTable.userId, ids.stranger)))
            assert.equal(member?.role, "contributor")
            assert.equal((await TaskboardService.getTaskboard(db, ids.stranger, boardId)).role, "contributor")

            await rejects(MemberService.acceptInvite(db, { id: ids.stranger, email: email("stranger") }, token), 400)
        })

        it("refuses a different email, an expired link and a made-up token", async () => {
            const forSomeoneElse = await makeInvite("someone-else@example.test", "admin")
            await rejects(MemberService.acceptInvite(db, { id: ids.contributor, email: email("contributor") }, forSomeoneElse), 403)
            const expired = await makeInvite(email("contributor"), "admin", { expired: true })
            await rejects(MemberService.acceptInvite(db, { id: ids.contributor, email: email("contributor") }, expired), 400)
            await rejects(MemberService.acceptInvite(db, { id: ids.contributor, email: email("contributor") }, "x".repeat(43)), 400)
        })

        it("does not change the role of someone already on the board", async () => {
            const token = await makeInvite(email("contributor"), "admin")
            await MemberService.acceptInvite(db, { id: ids.contributor, email: email("contributor") }, token)
            assert.equal((await TaskboardService.getTaskboard(db, ids.contributor, boardId)).role, "contributor")
        })
    })

    it("lets a member leave, and the board then disappears for them", async () => {
        await MemberService.removeMember(db, ids.stranger, boardId, ids.stranger)
        await rejects(TaskboardService.getTaskboard(db, ids.stranger, boardId), 404)
        await MemberService.removeMember(db, ids.owner, boardId, ids.contributor)
        await rejects(NotesService.getNotesByCategory(db, ids.contributor, categoryId), 404)
    })
})
