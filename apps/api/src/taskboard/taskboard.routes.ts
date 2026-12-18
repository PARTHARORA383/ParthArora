import { Hono } from 'hono'
import type { AppEnv } from '../common/types/app.js'
import TaskboardController from './taskboard.controller.js'
import MemberController from './member.controller.js'
import { requireAuth } from '../common/middleware/auth.js'
import { userRateLimit } from '../common/middleware/rate-limit.js'
import validateBody, { validateUuidParam } from '../common/middleware/validate.js'
import { taskboardSchema, updateTaskboardSchema } from './taskboard.types.js'
import { inviteSchema, updateMemberSchema, acceptInviteSchema } from './member.types.js'

const router = new Hono<AppEnv>()

router.use('*', requireAuth)
router.use('*', userRateLimit)

router.get('/', TaskboardController.getTaskboards)
router.get('/:id', validateUuidParam('id'), TaskboardController.getTaskboard)
router.post('/', validateBody(taskboardSchema), TaskboardController.createTaskboard)
router.patch('/:id', validateUuidParam('id'), validateBody(updateTaskboardSchema), TaskboardController.updateTaskboard)
router.delete('/:id', validateUuidParam('id'), TaskboardController.deleteTaskboard)

// Accepting an invitation: any signed-in user holding the emailed token. (Registered before the
// "/:id" routes only for readability; the paths don't overlap.)
router.post('/invites/accept', validateBody(acceptInviteSchema), MemberController.acceptInvite)

// Members and invitations (owner only; a member may remove themselves to leave a board).
router.get('/:id/members', validateUuidParam('id'), MemberController.getMembers)
router.patch('/:id/members/:userId', validateUuidParam('id'), validateBody(updateMemberSchema), MemberController.updateMemberRole)
router.delete('/:id/members/:userId', validateUuidParam('id'), MemberController.removeMember)
router.post('/:id/invites', validateUuidParam('id'), validateBody(inviteSchema), MemberController.createInvite)
router.delete('/:id/invites/:inviteId', validateUuidParam('id'), validateUuidParam('inviteId'), MemberController.revokeInvite)

export default router
