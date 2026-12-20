import { NextResponse } from "next/server";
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

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();

    const [worksList, heroesList, toponymsList, episodesList, profiles] =
      await Promise.all([
        db.select().from(works).orderBy(asc(works.number)),
        db.select().from(heroes).orderBy(asc(heroes.id)),
        db.select().from(toponyms).orderBy(asc(toponyms.id)),
        db.select().from(insertedEpisodes).orderBy(asc(insertedEpisodes.id)),
        db.select().from(studentProfile).orderBy(asc(studentProfile.id)),
      ]);

    return NextResponse.json({
      works: worksList,
      heroes: heroesList,
      toponyms: toponymsList,
      episodes: episodesList,
      profile: profiles[0] ?? {
        id: 1,
        studentName: "Ученик 11 класса",
        teacherName: "",
        goalNote: "ЕГЭ по литературе на 90+ баллов",
      },
    });
  } catch (error) {
    console.error("GET /api/works error:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить данные произведений" },
      { status: 500 }
    );
  }
}
