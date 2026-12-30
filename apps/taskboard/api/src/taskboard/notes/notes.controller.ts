import type { Context } from "hono"
import type { AppEnv } from "../../common/types/app.js"
import ApiResponse from "../../common/utils/response.js"
import NotesService from "./notes.service.js"
import { publishForCategory } from "../../realtime/publish.js"
import type { createNoteInput, updateNoteInput, reorderNoteInput, getNotesQueryInput } from "./notes.types.js"

const NotesController = {

    getNotesByCategory: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const categoryId = c.req.param('categoryId') as string
        const { limit, offset } = c.get('validatedQuery') as getNotesQueryInput
        const notes = await NotesService.getNotesByCategory(c.get('db'), userId, categoryId, { limit, offset })
        return ApiResponse.success(c, notes, 'Notes fetched successfully')
    }
    ,
    createNote: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const note = await NotesService.createNote(c.get('db'), userId, c.get('validatedBody') as createNoteInput)
        await publishForCategory(c, note.categoryId, { type: "note.created", note })
        return ApiResponse.created(c, note, 'Note created successfully')
    }
    ,
    updateNote: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const id = c.req.param('id') as string
        const note = await NotesService.updateNote(c.get('db'), userId, id, c.get('validatedBody') as updateNoteInput)
        await publishForCategory(c, note.categoryId, { type: "note.updated", note })
        return ApiResponse.success(c, note, 'Note updated successfully')
    }
    ,
    deleteNote: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const id = c.req.param('id') as string
        const note = await NotesService.deleteNote(c.get('db'), userId, id)
        await publishForCategory(c, note.categoryId, { type: "note.deleted", noteId: note.id, categoryId: note.categoryId })
        return ApiResponse.success(c, note, 'Note deleted successfully')
    }
    ,
    reorderNote: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const id = c.req.param('id') as string
        const note = await NotesService.reorderNote(c.get('db'), userId, id, c.get('validatedBody') as reorderNoteInput)
        // A drop may renumber the whole column, so tell clients to refetch it instead of patching one row.
        await publishForCategory(c, note.categoryId, { type: "notes.reordered", categoryIds: [note.categoryId] })
        return ApiResponse.success(c, note, 'Note reordered successfully')
    }

}

export default NotesController
