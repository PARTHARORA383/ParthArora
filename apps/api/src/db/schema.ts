import { defineRelations } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  doublePrecision,
  integer,
  boolean,
  timestamp,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { user, session, account, verification } from "./auth-schema.js";

export { user, session, account, verification };

// A board of categories (and their notes). Every category belongs to exactly one taskboard, and for
// now only its owner can use it; roles for other members come later.
export const taskboardsTable = pgTable(
  "taskboard",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // Order in the board switcher; same fractional-position idea as categories and notes.
    position: doublePrecision("position").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("taskboard_ownerId_position_idx").on(table.ownerId, table.position)],
);

export const categoriesTable = pgTable(
  "category",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Nullable in schema to allow non-destructive migration when legacy
    // categories exist without an owner; all new categories require a userId
    // and queries always scope by userId = authenticated user.
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    // Nullable only until existing categories are backfilled into a taskboard; it becomes not null
    // right after. Deleting a taskboard deletes its categories (and their notes).
    taskboardId: uuid("taskboard_id").references(() => taskboardsTable.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: doublePrecision("position").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("category_userId_idx").on(table.userId),
    index("category_taskboardId_position_idx").on(table.taskboardId, table.position),
  ],
);


export const notesTable = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categoriesTable.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => notesTable.id,
      { onDelete: "cascade" }
    ),
    title: text("title").notNull(),
    position: doublePrecision("position").notNull(),
    done: boolean("done").notNull().default(false),
    content: text("content"),
    deadline: timestamp("deadline"),
    // Optimistic-concurrency token: bumped on every PUT of a parent note.
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("notes_categoryId_idx").on(table.categoryId),
    index("notes_parentId_idx").on(table.parentId),
  ],);


export const requestsTable = pgTable(
  "request",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    email: text("email").notNull(),
    name: text("name").notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("request_userId_idx").on(table.userId)],
);


export const relations = defineRelations(
  {
    user,
    session,
    account,
    verification,
    taskboardsTable,
    categoriesTable,
    notesTable,
  },
  (r) => ({
    user: {
      sessions: r.many.session({
        from: r.user.id,
        to: r.session.userId,
      }),
      accounts: r.many.account({
        from: r.user.id,
        to: r.account.userId,
      }),
      categories: r.many.categoriesTable({
        from: r.user.id,
        to: r.categoriesTable.userId,
      }),
      taskboards: r.many.taskboardsTable({
        from: r.user.id,
        to: r.taskboardsTable.ownerId,
      }),
    },
    session: {
      user: r.one.user({
        from: r.session.userId,
        to: r.user.id,
      }),
    },
    account: {
      user: r.one.user({
        from: r.account.userId,
        to: r.user.id,
      }),
    },
    taskboardsTable: {
      owner: r.one.user({
        from: r.taskboardsTable.ownerId,
        to: r.user.id,
      }),
      categories: r.many.categoriesTable({
        from: r.taskboardsTable.id,
        to: r.categoriesTable.taskboardId,
      }),
    },
    categoriesTable: {
      user: r.one.user({
        from: r.categoriesTable.userId,
        to: r.user.id,
      }),
      taskboard: r.one.taskboardsTable({
        from: r.categoriesTable.taskboardId,
        to: r.taskboardsTable.id,
      }),
      notes: r.many.notesTable({
        from: r.categoriesTable.id,
        to: r.notesTable.categoryId,
      }),
    },
    notesTable: {
      category: r.one.categoriesTable({
        from: r.notesTable.categoryId,
        to: r.categoriesTable.id,
      }),

      parent: r.one.notesTable({
        from: r.notesTable.parentId,
        to: r.notesTable.id,
      }),

      subtasks: r.many.notesTable({
        from: r.notesTable.id,
        to: r.notesTable.parentId,
      }),
    },
  }),
);

