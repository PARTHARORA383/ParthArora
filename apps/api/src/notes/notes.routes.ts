import { Hono } from 'hono'
import type { AppEnv } from '../common/types/app.js'
import NotesController from './notes.controller.js'
import validateBody, { validateQuery } from '../common/middleware/validate.js'
import { createNoteSchema, updateNoteSchema, reorderNoteSchema, getNotesQuerySchema } from './notes.types.js'

const router = new Hono<AppEnv>()

router.get('/:categoryId', validateQuery(getNotesQuerySchema), NotesController.getNotesByCategory)
router.post('/', validateBody(createNoteSchema), NotesController.createNote)
router.put('/:id', validateBody(updateNoteSchema), NotesController.updateNote)
router.patch('/:id/reorder', validateBody(reorderNoteSchema), NotesController.reorderNote)
router.delete('/:id', NotesController.deleteNote)

export default router
