/**
 * Taskboard's changelog, newest first. Every entry is grouped from the real commit history of
 * apps/tasks, apps/api and packages/ui (all branches), by the day the work landed.
 */

export type ChangelogVisual = "presence" | "colors" | "landing" | "sharing" | "editor" | "deadline" | "board"

export type ChangelogEntry = {
    /** ISO date (YYYY-MM-DD), also used as the entry's anchor. */
    date: string
    title: string
    summary: string
    visual?: ChangelogVisual
    new?: string[]
    improved?: string[]
    fixed?: string[]
}

export const CHANGELOG: ChangelogEntry[] = [
    {
        date: "2026-12-22",
        title: "Share cards and a launch film",
        summary: "Taskboard now looks right when it is shared, and has a short film that shows it in use.",
        visual: "landing",
        new: [
            "Page title, description, Open Graph and Twitter tags, with a 1200×630 screenshot of the landing page as the share image.",
            "A launch film of the real board UI, from the blue wipe into live editing, cut to 12.9 seconds with its own soundtrack.",
        ],
    },
    {
        date: "2026-12-21",
        title: "A home page, a sign-in dialog and board colours",
        summary: "Signed-out visitors get a proper welcome, sign-in moves into a dialog, and every board can have its own colour.",
        visual: "colors",
        new: [
            "A signed-out home page: a fan of folders, “Plan your work, stay in sync, and get things done.” and a Get started button.",
            "Sign in from a dialog instead of a separate /login page, with the logo and a strip of folders along the bottom.",
            "Board colours: pick blue, yellow, green, red, purple or orange from a board’s right-click menu (owners only).",
            "The Taskboard wordmark: hover it to see a design-tool selection box with its measured size.",
        ],
        improved: [
            "The boards list is the home page for signed-in people, with a short intro above it.",
            "Light, Dark and System theme tabs now live in the account menu.",
            "Signing out goes straight home without flashing the sign-in dialog.",
        ],
    },
    {
        date: "2026-12-21",
        title: "Live collaboration",
        summary: "Boards update in real time, and you can see who is online and which note they have open.",
        visual: "presence",
        new: [
            "Every board has a live room: notes, categories, renames, deletions and member changes appear for everyone as they are saved.",
            "An animated group of avatars in the header shows everyone online, each with a pulsing green dot.",
            "Notes someone else has open show their avatar and an “is editing” chip; opening one warns you that a teammate is in it.",
            "Notes a teammate just changed are highlighted, and their deletions show a toast.",
            "Avatars: choose one of eight built-in characters from Change avatar, or keep your Google or GitHub picture.",
        ],
        improved: [
            "The board reconnects on its own after a dropped connection and catches up on anything it missed.",
            "Live updates wait while you drag a card or a drop is saving, so nothing jumps under your cursor.",
            "The header shows just your avatar as a round button.",
        ],
        fixed: [
            "Notes save against the version your draft started from, so a live update can never hide a conflict.",
            "You leave a board straight away when it is deleted or you are removed from it.",
        ],
    },
    {
        date: "2026-12-18",
        title: "Sharing and roles",
        summary: "Invite teammates to a board by email and choose what each of them can do.",
        visual: "sharing",
        new: [
            "Owner, admin and contributor roles, enforced by the API on every board, category and note.",
            "A Share dialog with a role dropdown (with descriptions) and Remove, plus email invitations and an /invite page to accept them.",
            "Share sits after Edit name in the board card menu for owners; members can Leave a board.",
        ],
        improved: ["Contributors get a read-only view of the board.", "Signing in from an invitation brings you back to it."],
    },
    {
        date: "2026-12-17",
        title: "Multiple taskboards",
        summary: "Keep separate boards for separate work, each with its own categories and notes.",
        new: [
            "A home page that lists your taskboards, with add, rename and delete, and a page for each board.",
            "New boards start with three categories and a starter note in each.",
        ],
        improved: [
            "A note dims and locks while its new position is saving.",
            "Fair-use limits per person (50 categories, 500 notes per category, five feature requests an hour), with a clear message when you hit one.",
        ],
        fixed: ["Rate-limited reads are no longer retried over and over."],
    },
    {
        date: "2026-12-16",
        title: "Code blocks, deadlines that warn you, and feature requests",
        summary: "A richer editor, deadlines that turn red when they pass, and a direct line for ideas.",
        visual: "deadline",
        new: [
            "Code blocks with syntax highlighting for every Shiki language, a language picker and a copy button.",
            "Request a feature: a dialog in the header that sends your idea to the team.",
            "Overdue notes get a red border and a “Deadline reached” tooltip; overdue subtasks turn red too.",
            "A soft click when you drop a note, and a welcome email when you sign up.",
        ],
        improved: [
            "Done notes slide to the bottom of their category.",
            "Saving keeps the editor open, and every toast uses the same white status toast.",
            "Skeletons while a category or note is being created, and an Untitled placeholder for empty titles.",
            "Subtask descriptions show as a one-line preview on cards, and the open note has a light blue border.",
        ],
        fixed: ["The slash menu scrolls with the arrow keys, and hovering no longer steals the selection while scrolling."],
    },
    {
        date: "2026-12-15",
        title: "Subtasks inside notes",
        summary: "Subtasks become blocks in the note itself, alongside your text, lists and headings.",
        visual: "editor",
        new: [
            "Inline subtask blocks with their own title, done state, deadline and details.",
            "A “Turn into” menu in the selection toolbar converts text, headings, lists, quotes, code and subtasks into one another.",
            "Pasted or converted lists become one subtask per item; press Enter on a subtask to start the next one.",
            "A hover “+” menu for adding blocks, and pill buttons across the app.",
        ],
        improved: [
            "Redesigned note cards and subtask blocks, with inline markdown on cards and titles.",
            "A new editor header: a done circle, a wrapping title and a struck-through body when done.",
            "Reopening a note reopens its subtasks, and the editor panel is wider.",
            "A connection status toast while the page loads.",
        ],
        fixed: [
            "Notes save with a version number, so two saves can no longer overwrite each other silently.",
            "The selection toolbar renders above everything instead of being clipped.",
        ],
    },
    {
        date: "2026-12-14",
        title: "Sign in, and real deadlines",
        summary: "Your boards are now yours: sign in with Google or GitHub, and set deadlines down to the minute.",
        new: [
            "Sign in with Google or GitHub; every board and note belongs to its owner.",
            "A deadline dialog with a calendar and a wheel time picker.",
        ],
        improved: ["If a drag and drop fails to save, the card moves back and you get an error toast."],
    },
    {
        date: "2026-12-11",
        title: "A cleaner board and a split editor",
        summary: "The board is redesigned around calm columns, and notes open in a panel beside it.",
        visual: "board",
        new: [
            "A note editor panel that opens beside the board instead of editing in place.",
            "A light and dark theme toggle.",
            "Marking a note done animates a tick and a strike-through.",
        ],
        improved: [
            "Borderless, fixed-width columns: one, two, three or four per row depending on the screen.",
            "Theme-aware note cards instead of yellow sticky notes, with only a drag handle on the card.",
        ],
    },
    {
        date: "2026-12-09",
        title: "Taskboard gets its own app",
        summary: "The task board moves into its own app on a new edge API, with deadlines and a shared UI kit.",
        new: [
            "Taskboard runs as its own app, backed by an API on Cloudflare Workers.",
            "A deadline date picker in the note header.",
            "Shared components and a rich-text editor in a common UI package.",
        ],
        improved: ["Notes load a page at a time for each category."],
    },
    {
        date: "2026-10-29",
        title: "Drag and drop",
        summary: "Notes can be dragged to reorder them, within a category or across to another one.",
        new: ["Drag notes to reorder them, within and across categories.", "Select several task rows and delete them together."],
        improved: ["Note cards get softer, rounded corners."],
        fixed: [
            "Backspace on an empty first task no longer deletes it.",
            "An empty row’s placeholder can no longer be selected.",
            "Deleting a task row now deletes it on the server too.",
        ],
    },
    {
        date: "2026-10-28",
        title: "The first board",
        summary: "Categories and notes load from the API, and you can add notes and tasks right on the board.",
        new: ["Categories and notes load when the page opens.", "Add notes and tasks from the board."],
        improved: ["Notes no longer need a unique title."],
    },
    {
        date: "2026-10-26",
        title: "Categories, notes and tasks",
        summary: "The foundations: an API for categories, notes and tasks, stored in Postgres.",
        new: [
            "Create, read, update and delete categories, notes and tasks.",
            "Tasks keep their order, and can be reordered without renumbering every row.",
            "Notes are fetched per category rather than all at once.",
        ],
    },
]
