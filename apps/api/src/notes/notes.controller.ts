import type { Request, Response } from "express"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import NotesService from "./notes.service.js"
import type { createNoteInput, updateNoteInput, reorderNoteInput } from "./notes.types.js"

const NotesController = {

    getNotesByCategory: async (req: Request, res: Response) => {
        try {
            const categoryId = String(req.params.categoryId)
            const notes = await NotesService.getNotesByCategory(categoryId)
            ApiResponse.success(res, notes, 'Notes fetched successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    createNote: async (req: Request, res: Response) => {
        try {
            const note = await NotesService.createNote(req.body as createNoteInput)
            ApiResponse.created(res, note, 'Note created successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    updateNote: async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id)
            const note = await NotesService.updateNote(id, req.body as updateNoteInput)
            ApiResponse.success(res, note, 'Note updated successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    deleteNote: async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id)
            const note = await NotesService.deleteNote(id)
            ApiResponse.success(res, note, 'Note deleted successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    reorderNote: async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id)
            const note = await NotesService.reorderNote(id, req.body as reorderNoteInput)
            ApiResponse.success(res, note, 'Note reordered successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }

}

export default NotesController
