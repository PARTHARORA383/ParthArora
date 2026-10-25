import type { Request, Response, NextFunction } from "express"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import NotesService from "./notes.service.js"
import type { createNoteInput, updateNoteInput } from "./notes.types.js"

const NotesController = {

    createNote: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const note = await NotesService.createNote(req.body as createNoteInput)
            ApiResponse.created(res, note, 'Note created successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    updateNote: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const note = await NotesService.updateNote(id, req.body as updateNoteInput)
            ApiResponse.success(res, note, 'Note updated successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    deleteNote: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const note = await NotesService.deleteNote(id)
            ApiResponse.success(res, note, 'Note deleted successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }

}

export default NotesController
