import { NextResponse } from "next/server";
import { db } from "@/db";
import { heroes } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const workId = Number(body.workId);
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!Number.isInteger(workId) || workId <= 0 || !name) {
      return NextResponse.json(
        { error: "Укажите произведение и имя героя" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(heroes)
      .values({
        workId,
        name,
        socialEstate: String(body.socialEstate ?? "").trim(),
        occupation: String(body.occupation ?? "").trim(),
        socialConnections: String(body.socialConnections ?? "").trim(),
        qualities: String(body.qualities ?? "").trim(),
        textFacts: String(body.textFacts ?? "").trim(),
        compareWith: String(body.compareWith ?? "").trim(),
        portraitKey: String(body.portraitKey ?? "auto"),
        isCompleted: Boolean(body.isCompleted ?? false),
      })
      .returning();

    return NextResponse.json({ hero: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/heroes error:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить карточку героя" },
      { status: 500 }
    );
  }
}
