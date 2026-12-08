import { Router } from 'express'
import NotesController from './notes.controller.js'
import validateBody from '../common/middleware/validate.js'
import { createNoteSchema, updateNoteSchema, reorderNoteSchema } from './notes.types.js'

const router = Router()

router.get('/:categoryId', NotesController.getNotesByCategory)
router.post('/', validateBody(createNoteSchema), NotesController.createNote)
router.put('/:id', validateBody(updateNoteSchema), NotesController.updateNote)
router.patch('/:id/reorder', validateBody(reorderNoteSchema), NotesController.reorderNote)
router.delete('/:id', NotesController.deleteNote)

export default router
