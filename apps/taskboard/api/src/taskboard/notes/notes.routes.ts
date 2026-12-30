import { Hono } from 'hono'
import type { AppEnv } from '../../common/types/app.js'
import NotesController from './notes.controller.js'
import { requireAuth } from '../../common/middleware/auth.js'
import { userRateLimit } from '../../common/middleware/rate-limit.js'
import validateBody, { validateQuery, validateUuidParam } from '../../common/middleware/validate.js'
import { createNoteSchema, updateNoteSchema, reorderNoteSchema, getNotesQuerySchema } from './notes.types.js'

const router = new Hono<AppEnv>()

router.use('*', requireAuth)
router.use('*', userRateLimit)

router.get('/:categoryId', validateUuidParam('categoryId'), validateQuery(getNotesQuerySchema), NotesController.getNotesByCategory)
router.post('/', validateBody(createNoteSchema), NotesController.createNote)
router.put('/:id', validateUuidParam('id'), validateBody(updateNoteSchema), NotesController.updateNote)
router.patch('/:id/reorder', validateUuidParam('id'), validateBody(reorderNoteSchema), NotesController.reorderNote)
router.delete('/:id', validateUuidParam('id'), NotesController.deleteNote)

export default router
