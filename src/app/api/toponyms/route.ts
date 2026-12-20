import { NextResponse } from "next/server";
import { db } from "@/db";
import { toponyms } from "@/db/schema";

const ALLOWED_CATEGORIES = new Set(["city", "estate", "village", "river"]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const workId = Number(body.workId);
    const category = String(body.category ?? "");
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const note = typeof body.note === "string" ? body.note.trim() : "";

    if (
      !Number.isInteger(workId) ||
      workId <= 0 ||
      !ALLOWED_CATEGORIES.has(category) ||
      !name
    ) {
      return NextResponse.json(
        { error: "Укажите категорию и название топонима" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(toponyms)
      .values({
        workId,
        category,
        name,
        note,
      })
      .returning();

    return NextResponse.json({ toponym: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/toponyms error:", error);
    return NextResponse.json(
      { error: "Не удалось добавить топоним" },
      { status: 500 }
    );
  }
}
