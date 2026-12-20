import { NextResponse } from "next/server";
import { db } from "@/db";
import { studentProfile } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const studentName =
      typeof body.studentName === "string" && body.studentName.trim()
        ? body.studentName.trim()
        : "Ученик 11 класса";
    const teacherName =
      typeof body.teacherName === "string" ? body.teacherName.trim() : "";
    const goalNote =
      typeof body.goalNote === "string" && body.goalNote.trim()
        ? body.goalNote.trim()
        : "ЕГЭ по литературе на 90+ баллов";

    const existing = await db
      .select()
      .from(studentProfile)
      .orderBy(asc(studentProfile.id));

    if (existing.length === 0) {
      const [created] = await db
        .insert(studentProfile)
        .values({ studentName, teacherName, goalNote })
        .returning();
      return NextResponse.json({ profile: created });
    }

    const [updated] = await db
      .update(studentProfile)
      .set({
        studentName,
        teacherName,
        goalNote,
        updatedAt: new Date(),
      })
      .where(eq(studentProfile.id, existing[0].id))
      .returning();

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить профиль" },
      { status: 500 }
    );
  }
}
