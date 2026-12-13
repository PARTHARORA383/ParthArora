import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import NotesService from "./notes.service.js"
import type { createNoteInput, updateNoteInput, reorderNoteInput, getNotesQueryInput } from "./notes.types.js"

const NotesController = {

    getNotesByCategory: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const categoryId = c.req.param('categoryId') as string
            const { limit, offset } = c.get('validatedQuery') as getNotesQueryInput
            const notes = await NotesService.getNotesByCategory(c.get('db'), userId, categoryId, { limit, offset })
            return ApiResponse.success(c, notes, 'Notes fetched successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    createNote: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const note = await NotesService.createNote(c.get('db'), userId, c.get('validatedBody') as createNoteInput)
            return ApiResponse.created(c, note, 'Note created successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    updateNote: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const id = c.req.param('id') as string
            const note = await NotesService.updateNote(c.get('db'), userId, id, c.get('validatedBody') as updateNoteInput)
            return ApiResponse.success(c, note, 'Note updated successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    deleteNote: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const id = c.req.param('id') as string
            const note = await NotesService.deleteNote(c.get('db'), userId, id)
            return ApiResponse.success(c, note, 'Note deleted successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    reorderNote: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const id = c.req.param('id') as string
            const note = await NotesService.reorderNote(c.get('db'), userId, id, c.get('validatedBody') as reorderNoteInput)
            return ApiResponse.success(c, note, 'Note reordered successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }

}

export default NotesController
