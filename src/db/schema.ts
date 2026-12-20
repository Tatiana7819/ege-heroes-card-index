import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const works = pgTable("works", {
  id: serial("id").primaryKey(),
  number: integer("number").notNull().unique(),
  author: text("author").notNull(),
  title: text("title").notNull(),
  pages: integer("pages").notNull(),
  epoch: text("epoch").notNull(),
  genre: text("genre").notNull(),
  keyHeroesHint: jsonb("key_heroes_hint").$type<string[]>().notNull(),
  toponymHint: text("toponym_hint").notNull(),
  episodeHint: text("episode_hint").notNull(),
  illustrationKey: text("illustration_key").notNull(),
  isCompleted: boolean("is_completed").default(false).notNull(),
  victoryReaction: text("victory_reaction"),
  completedAt: timestamp("completed_at"),
});

export const heroes = pgTable("heroes", {
  id: serial("id").primaryKey(),
  workId: integer("work_id")
    .references(() => works.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  socialEstate: text("social_estate").default("").notNull(),
  occupation: text("occupation").default("").notNull(),
  socialConnections: text("social_connections").default("").notNull(),
  qualities: text("qualities").default("").notNull(),
  textFacts: text("text_facts").default("").notNull(),
  compareWith: text("compare_with").default("").notNull(),
  portraitKey: text("portrait_key").default("auto").notNull(),
  isCompleted: boolean("is_completed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const toponyms = pgTable("toponyms", {
  id: serial("id").primaryKey(),
  workId: integer("work_id")
    .references(() => works.id, { onDelete: "cascade" })
    .notNull(),
  category: text("category").notNull(), // 'city' | 'estate' | 'village' | 'river'
  name: text("name").notNull(),
  note: text("note").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertedEpisodes = pgTable("inserted_episodes", {
  id: serial("id").primaryKey(),
  workId: integer("work_id")
    .references(() => works.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  significance: text("significance").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studentProfile = pgTable("student_profile", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").default("Ученик 11 класса").notNull(),
  teacherName: text("teacher_name").default("").notNull(),
  goalNote: text("goal_note")
    .default("ЕГЭ по литературе на 90+ баллов")
    .notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type WorkRow = typeof works.$inferSelect;
export type HeroRow = typeof heroes.$inferSelect;
export type ToponymRow = typeof toponyms.$inferSelect;
export type InsertedEpisodeRow = typeof insertedEpisodes.$inferSelect;
export type StudentProfileRow = typeof studentProfile.$inferSelect;
