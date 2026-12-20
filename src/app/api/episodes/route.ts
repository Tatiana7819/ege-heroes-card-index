import { NextResponse } from "next/server";
import { db } from "@/db";
import { insertedEpisodes } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const workId = Number(body.workId);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const significance =
      typeof body.significance === "string" ? body.significance.trim() : "";

    if (!Number.isInteger(workId) || workId <= 0 || !title) {
      return NextResponse.json(
        { error: "Укажите название вставного эпизода" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(insertedEpisodes)
      .values({
        workId,
        title,
        significance,
      })
      .returning();

    return NextResponse.json({ episode: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/episodes error:", error);
    return NextResponse.json(
      { error: "Не удалось добавить вставной эпизод" },
      { status: 500 }
    );
  }
}
