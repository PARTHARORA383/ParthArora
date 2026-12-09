import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import NotesService from "./notes.service.js"
import type { createNoteInput, updateNoteInput, reorderNoteInput } from "./notes.types.js"

// `undefined` (param omitted) is left alone; anything else must be a
// non-negative integer, or the request is malformed.
function parsePositiveInt(value: string | undefined) {
    if (value === undefined) return undefined
    const parsed = Number(value)
    if (!Number.isInteger(parsed) || parsed < 0) {
        throw ApiError.badRequest("limit/offset must be non-negative integers")
    }
    return parsed
}

const NotesController = {

    getNotesByCategory: async (c: Context<AppEnv>) => {
        try {
            const categoryId = c.req.param('categoryId') as string
            const limit = parsePositiveInt(c.req.query('limit'))
            const offset = parsePositiveInt(c.req.query('offset'))
            const notes = await NotesService.getNotesByCategory(c.get('db'), categoryId, { limit, offset })
            return ApiResponse.success(c, notes, 'Notes fetched successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    createNote: async (c: Context<AppEnv>) => {
        try {
            const note = await NotesService.createNote(c.get('db'), c.get('validatedBody') as createNoteInput)
            return ApiResponse.created(c, note, 'Note created successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    updateNote: async (c: Context<AppEnv>) => {
        try {
            const id = c.req.param('id') as string
            const note = await NotesService.updateNote(c.get('db'), id, c.get('validatedBody') as updateNoteInput)
            return ApiResponse.success(c, note, 'Note updated successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    deleteNote: async (c: Context<AppEnv>) => {
        try {
            const id = c.req.param('id') as string
            const note = await NotesService.deleteNote(c.get('db'), id)
            return ApiResponse.success(c, note, 'Note deleted successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    reorderNote: async (c: Context<AppEnv>) => {
        try {
            const id = c.req.param('id') as string
            const note = await NotesService.reorderNote(c.get('db'), id, c.get('validatedBody') as reorderNoteInput)
            return ApiResponse.success(c, note, 'Note reordered successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }

}

export default NotesController
