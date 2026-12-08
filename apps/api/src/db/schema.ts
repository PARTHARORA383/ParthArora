import { pgTable, uuid, text, doublePrecision, boolean, timestamp } from "drizzle-orm/pg-core"

export const categoriesTable = pgTable("category", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  position: doublePrecision("position").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const notesTable = pgTable("notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categoriesTable.id),
  title: text("title").notNull(),
  position: doublePrecision("position").notNull(),
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const tasksTable = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  noteId: uuid("note_id")
    .notNull()
    .references(() => notesTable.id),
  title: text("title").notNull(),
  position: doublePrecision("position").notNull(),
  done: boolean("done").notNull().default(false),
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})
