import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiResponse from "../common/utils/response.js"
import MemberService from "./member.service.js"
import { publishToBoard } from "../realtime/publish.js"
import type { Role } from "./access.js"
import type { inviteInput, updateMemberInput, acceptInviteInput } from "./member.types.js"

const MemberController = {

    getMembers: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const result = await MemberService.getMembers(c.get('db'), userId, c.req.param('id') as string)
        return ApiResponse.success(c, result, 'Members fetched successfully')
    }
    ,
    updateMemberRole: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const taskboardId = c.req.param('id') as string
        const member = await MemberService.updateMemberRole(
            c.get('db'), userId, taskboardId, c.req.param('userId') as string, c.get('validatedBody') as updateMemberInput,
        )
        publishToBoard(c, taskboardId, { type: "member.role_changed", userId: member.userId, role: member.role as Role })
        return ApiResponse.success(c, member, 'Member updated successfully')
    }
    ,
    removeMember: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const taskboardId = c.req.param('id') as string
        const member = await MemberService.removeMember(c.get('db'), userId, taskboardId, c.req.param('userId') as string)
        publishToBoard(c, taskboardId, { type: "member.removed", userId: member.userId })
        return ApiResponse.success(c, member, 'Member removed successfully')
    }
    ,
    createInvite: async (c: Context<AppEnv>) => {
        const user = c.get('user')
        const result = await MemberService.createInvite(
            c.get('db'), c.env, { id: user.id, name: user.name ?? "" }, c.req.param('id') as string, c.get('validatedBody') as inviteInput,
        )
        return ApiResponse.created(c, result, result.emailSent ? 'Invitation sent' : 'Invitation created, but the email could not be sent')
    }
    ,
    revokeInvite: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const invite = await MemberService.revokeInvite(c.get('db'), userId, c.req.param('id') as string, c.req.param('inviteId') as string)
        return ApiResponse.success(c, invite, 'Invitation cancelled')
    }
    ,
    acceptInvite: async (c: Context<AppEnv>) => {
        const user = c.get('user')
        const { token } = c.get('validatedBody') as acceptInviteInput
        const result = await MemberService.acceptInvite(c.get('db'), { id: user.id, email: user.email }, token)
        return ApiResponse.success(c, result, 'Invitation accepted')
    },
}

export default MemberController
