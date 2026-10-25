import { Router } from 'express'
import NotesController from './notes.controller.js'
import validateBody from '../common/middleware/validate.js'
import { createNoteSchema, updateNoteSchema } from './notes.types.js'

const router = Router()

router.post('/', validateBody(createNoteSchema), NotesController.createNote)
router.put('/:id', validateBody(updateNoteSchema), NotesController.updateNote)
router.delete('/:id', NotesController.deleteNote)

export default router
