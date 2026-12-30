import { and, count, eq, gt, isNull } from "drizzle-orm"
import ApiError from "../common/utils/error.js"
import { sendEmail } from "../common/email/index.js"
import type { Bindings } from "../common/types/app.js"
import { taskboardInvitesTable, taskboardMembersTable, taskboardsTable, user as userTable } from "../db/schema.js"
import type { Db } from "../db/index.js"
import { parseAllowedOrigins } from "../lib/auth.js"
import { getRole, requireRole } from "./access.js"
import type { inviteInput, updateMemberInput } from "./member.types.js"

export const MAX_MEMBERS_PER_TASKBOARD = 50
export const MAX_PENDING_INVITES_PER_TASKBOARD = 20
export const MAX_INVITES_PER_USER_PER_HOUR = 20
export const INVITE_LIFETIME_DAYS = 7

const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000

// The token goes in the email link; only its SHA-256 hash is stored, so a database leak can't be used to join boards.
function newToken(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(32))
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export async function hashToken(token: string): Promise<string> {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
}

const MemberService = {

    // Owner only: who is on the board, and who has been invited but hasn't accepted yet.
    getMembers: async (db: Db, userId: string, taskboardId: string) => {
        await requireRole(db, userId, taskboardId, "members.manage")

        const members = await db
            .select({
                userId: taskboardMembersTable.userId,
                role: taskboardMembersTable.role,
                joinedAt: taskboardMembersTable.createdAt,
                name: userTable.name,
                email: userTable.email,
            })
            .from(taskboardMembersTable)
            .innerJoin(userTable, eq(userTable.id, taskboardMembersTable.userId))
            .where(eq(taskboardMembersTable.taskboardId, taskboardId))
            .orderBy(taskboardMembersTable.createdAt)

        const invites = await db
            .select({
                id: taskboardInvitesTable.id,
                email: taskboardInvitesTable.email,
                role: taskboardInvitesTable.role,
                expiresAt: taskboardInvitesTable.expiresAt,
                createdAt: taskboardInvitesTable.createdAt,
            })
            .from(taskboardInvitesTable)
            .where(and(
                eq(taskboardInvitesTable.taskboardId, taskboardId),
                isNull(taskboardInvitesTable.acceptedAt),
                gt(taskboardInvitesTable.expiresAt, new Date()),
            ))
            .orderBy(taskboardInvitesTable.createdAt)

        return { members, invites }
    }
    ,
    // Owner only. Admin and contributor are the only roles that can be given; there is one owner per board.
    updateMemberRole: async (db: Db, userId: string, taskboardId: string, memberId: string, input: updateMemberInput) => {
        await requireRole(db, userId, taskboardId, "members.manage")

        const target = await getRole(db, memberId, taskboardId)
        if (!target) throw ApiError.notFound("Member not found")
        if (target === "owner") throw ApiError.badRequest("The owner's role can't be changed")

        const [updated] = await db.update(taskboardMembersTable)
            .set({ role: input.role })
            .where(and(eq(taskboardMembersTable.taskboardId, taskboardId), eq(taskboardMembersTable.userId, memberId)))
            .returning()

        if (!updated) throw ApiError.notFound("Member not found")
        return updated
    }
    ,
    // The owner can remove anyone but themselves; any other member can remove themselves (leave the board).
    removeMember: async (db: Db, userId: string, taskboardId: string, memberId: string) => {
        const role = await getRole(db, userId, taskboardId)
        if (!role) throw ApiError.notFound("Taskboard not found")

        const target = await getRole(db, memberId, taskboardId)
        if (!target) throw ApiError.notFound("Member not found")
        if (target === "owner") throw ApiError.badRequest("The owner can't be removed from their own board")

        if (memberId !== userId) {
            await requireRole(db, userId, taskboardId, "members.manage")
        }

        const [removed] = await db.delete(taskboardMembersTable)
            .where(and(eq(taskboardMembersTable.taskboardId, taskboardId), eq(taskboardMembersTable.userId, memberId)))
            .returning()

        if (!removed) throw ApiError.notFound("Member not found")
        return removed
    }
    ,
    // Owner only. Creates the invite and emails the link. If the address already has a pending invite it is
    // replaced (so "invite again" resends). The email never fails the request: `emailSent` says what happened.
    createInvite: async (db: Db, env: Bindings, inviter: { id: string; name: string }, taskboardId: string, input: inviteInput) => {
        await requireRole(db, inviter.id, taskboardId, "members.manage")

        const [board] = await db.select({ name: taskboardsTable.name }).from(taskboardsTable).where(eq(taskboardsTable.id, taskboardId))
        if (!board) throw ApiError.notFound("Taskboard not found")

        const [alreadyMember] = await db
            .select({ id: userTable.id })
            .from(userTable)
            .innerJoin(taskboardMembersTable, eq(taskboardMembersTable.userId, userTable.id))
            .where(and(eq(taskboardMembersTable.taskboardId, taskboardId), eq(userTable.email, input.email)))
        if (alreadyMember) throw ApiError.badRequest("That person is already on this board")

        const [members] = await db.select({ total: count() }).from(taskboardMembersTable).where(eq(taskboardMembersTable.taskboardId, taskboardId))
        if ((members?.total ?? 0) >= MAX_MEMBERS_PER_TASKBOARD) {
            throw ApiError.badRequest(`A taskboard can have at most ${MAX_MEMBERS_PER_TASKBOARD} members`)
        }

        const now = new Date()
        const [recent] = await db
            .select({ total: count() })
            .from(taskboardInvitesTable)
            .where(and(eq(taskboardInvitesTable.invitedBy, inviter.id), gt(taskboardInvitesTable.createdAt, new Date(now.getTime() - HOUR_MS))))
        if ((recent?.total ?? 0) >= MAX_INVITES_PER_USER_PER_HOUR) {
            throw ApiError.tooManyRequests("You've sent a lot of invitations. Try again in a while.")
        }

        const token = newToken()
        const invite = await db.transaction(async (tx) => {
            // One live invite per address: inviting again replaces the old link.
            await tx.delete(taskboardInvitesTable).where(and(
                eq(taskboardInvitesTable.taskboardId, taskboardId),
                eq(taskboardInvitesTable.email, input.email),
                isNull(taskboardInvitesTable.acceptedAt),
            ))

            const [pending] = await tx
                .select({ total: count() })
                .from(taskboardInvitesTable)
                .where(and(
                    eq(taskboardInvitesTable.taskboardId, taskboardId),
                    isNull(taskboardInvitesTable.acceptedAt),
                    gt(taskboardInvitesTable.expiresAt, now),
                ))
            if ((pending?.total ?? 0) >= MAX_PENDING_INVITES_PER_TASKBOARD) {
                throw ApiError.badRequest(`A taskboard can have at most ${MAX_PENDING_INVITES_PER_TASKBOARD} pending invitations`)
            }

            const [created] = await tx.insert(taskboardInvitesTable).values({
                taskboardId,
                email: input.email,
                role: input.role,
                tokenHash: await hashToken(token),
                invitedBy: inviter.id,
                expiresAt: new Date(now.getTime() + INVITE_LIFETIME_DAYS * DAY_MS),
            }).returning()

            if (!created) throw ApiError.internal("Failed to create invitation")
            return created
        })

        const origin = parseAllowedOrigins(env.FRONTEND_URL)[0]
        const sent = origin
            ? await sendEmail(env, "invite", {
                to: input.email,
                data: {
                    inviterName: inviter.name,
                    boardName: board.name,
                    role: input.role,
                    acceptUrl: `${origin}/invite?token=${encodeURIComponent(token)}`,
                    email: input.email,
                },
            })
            : { ok: false as const, error: "FRONTEND_URL is not set" }

        return {
            invite: { id: invite.id, email: invite.email, role: invite.role, expiresAt: invite.expiresAt, createdAt: invite.createdAt },
            emailSent: sent.ok,
        }
    }
    ,
    revokeInvite: async (db: Db, userId: string, taskboardId: string, inviteId: string) => {
        await requireRole(db, userId, taskboardId, "members.manage")

        const [deleted] = await db.delete(taskboardInvitesTable)
            .where(and(eq(taskboardInvitesTable.id, inviteId), eq(taskboardInvitesTable.taskboardId, taskboardId), isNull(taskboardInvitesTable.acceptedAt)))
            .returning({ id: taskboardInvitesTable.id })

        if (!deleted) throw ApiError.notFound("Invitation not found")
        return deleted
    }
    ,
    // Any signed-in user, but the invite must have been sent to their own email address.
    acceptInvite: async (db: Db, user: { id: string; email: string }, token: string) => {
        const tokenHash = await hashToken(token)

        return db.transaction(async (tx) => {
            const [invite] = await tx
                .select()
                .from(taskboardInvitesTable)
                .where(eq(taskboardInvitesTable.tokenHash, tokenHash))
                .for("update")

            if (!invite || invite.acceptedAt || invite.expiresAt <= new Date()) {
                throw ApiError.badRequest("This invitation is invalid or has expired")
            }
            if (invite.email.toLowerCase() !== user.email.toLowerCase()) {
                throw ApiError.forbidden(`This invitation was sent to ${invite.email}. Sign in with that email address to accept it.`)
            }

            // Already on the board (say, accepted from another device): keep the existing role.
            await tx.insert(taskboardMembersTable)
                .values({ taskboardId: invite.taskboardId, userId: user.id, role: invite.role })
                .onConflictDoNothing()

            await tx.update(taskboardInvitesTable)
                .set({ acceptedAt: new Date() })
                .where(eq(taskboardInvitesTable.id, invite.id))

            return { taskboardId: invite.taskboardId }
        })
    },
}

export default MemberService
