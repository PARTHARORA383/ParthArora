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

export const categoriesTable = pgTable(
  "category",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Nullable in schema to allow non-destructive migration when legacy
    // categories exist without an owner; all new categories require a userId
    // and queries always scope by userId = authenticated user.
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: doublePrecision("position").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("category_userId_idx").on(table.userId)],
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
    categoriesTable: {
      user: r.one.user({
        from: r.categoriesTable.userId,
        to: r.user.id,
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

