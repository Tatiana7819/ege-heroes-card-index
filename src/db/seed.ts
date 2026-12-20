import { db } from "./index";
import {
  works,
  heroes,
  toponyms,
  insertedEpisodes,
  studentProfile,
} from "./schema";
import {
  EGE_WORKS_SEED,
  STARTER_HEROES,
  STARTER_TOPONYMS,
  STARTER_EPISODES,
} from "@/lib/literature-data";
import { count } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const [{ value }] = await db.select({ value: count() }).from(works);
      if (value > 0) {
        // Ensure student profile exists
        const [{ value: profileCount }] = await db
          .select({ value: count() })
          .from(studentProfile);
        if (profileCount === 0) {
          await db.insert(studentProfile).values({
            studentName: "Ученик 11 класса",
            teacherName: "",
            goalNote: "ЕГЭ по литературе на 90+ баллов",
          });
        }
        return;
      }

      const insertedWorks = await db
        .insert(works)
        .values(
          EGE_WORKS_SEED.map((w) => ({
            number: w.number,
            author: w.author,
            title: w.title,
            pages: w.pages,
            epoch: w.epoch,
            genre: w.genre,
            keyHeroesHint: w.keyHeroesHint,
            toponymHint: w.toponymHint,
            episodeHint: w.episodeHint,
            illustrationKey: w.illustrationKey,
            isCompleted: false,
          }))
        )
        .returning();

      const workIdByNumber = new Map<number, number>();
      for (const w of insertedWorks) {
        workIdByNumber.set(w.number, w.id);
      }

      const heroValues = STARTER_HEROES.map((h) => ({
        workId: workIdByNumber.get(h.workNumber)!,
        name: h.name,
        socialEstate: h.socialEstate,
        occupation: h.occupation,
        socialConnections: h.socialConnections,
        qualities: h.qualities,
        textFacts: h.textFacts,
        compareWith: h.compareWith,
        portraitKey: h.portraitKey,
        isCompleted: h.isCompleted,
      })).filter((h) => Boolean(h.workId));

      if (heroValues.length > 0) {
        await db.insert(heroes).values(heroValues);
      }

      const toponymValues = STARTER_TOPONYMS.map((t) => ({
        workId: workIdByNumber.get(t.workNumber)!,
        category: t.category,
        name: t.name,
        note: t.note,
      })).filter((t) => Boolean(t.workId));

      if (toponymValues.length > 0) {
        await db.insert(toponyms).values(toponymValues);
      }

      const episodeValues = STARTER_EPISODES.map((e) => ({
        workId: workIdByNumber.get(e.workNumber)!,
        title: e.title,
        significance: e.significance,
      })).filter((e) => Boolean(e.workId));

      if (episodeValues.length > 0) {
        await db.insert(insertedEpisodes).values(episodeValues);
      }

      await db.insert(studentProfile).values({
        studentName: "Ученик 11 класса",
        teacherName: "",
        goalNote: "ЕГЭ по литературе на 90+ баллов",
      });
    } finally {
      seedPromise = null;
    }
  })();

  return seedPromise;
}
