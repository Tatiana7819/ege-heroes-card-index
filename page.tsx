import { db } from "@/db";
import {
  works,
  heroes,
  toponyms,
  insertedEpisodes,
  studentProfile,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc } from "drizzle-orm";
import { LiteratureWorkspace } from "@/components/LiteratureWorkspace";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const [worksList, heroesList, toponymsList, episodesList, profiles] =
    await Promise.all([
      db.select().from(works).orderBy(asc(works.number)),
      db.select().from(heroes).orderBy(asc(heroes.id)),
      db.select().from(toponyms).orderBy(asc(toponyms.id)),
      db.select().from(insertedEpisodes).orderBy(asc(insertedEpisodes.id)),
      db.select().from(studentProfile).orderBy(asc(studentProfile.id)),
    ]);

  const profile = profiles[0] ?? {
    id: 1,
    studentName: "Ученик 11 класса",
    teacherName: "",
    goalNote: "ЕГЭ по литературе на 90+ баллов",
    updatedAt: new Date(),
  };

  return (
    <LiteratureWorkspace
      initialWorks={worksList}
      initialHeroes={heroesList}
      initialToponyms={toponymsList}
      initialEpisodes={episodesList}
      initialProfile={profile}
    />
  );
}
