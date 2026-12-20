import { NextResponse } from "next/server";
import { db } from "@/db";
import { heroes } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const heroId = Number(id);
    if (!Number.isInteger(heroId) || heroId <= 0) {
      return NextResponse.json({ error: "Invalid hero id" }, { status: 400 });
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json(
        { error: "Имя героя обязательно" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(heroes)
      .set({
        name,
        socialEstate: String(body.socialEstate ?? "").trim(),
        occupation: String(body.occupation ?? "").trim(),
        socialConnections: String(body.socialConnections ?? "").trim(),
        qualities: String(body.qualities ?? "").trim(),
        textFacts: String(body.textFacts ?? "").trim(),
        compareWith: String(body.compareWith ?? "").trim(),
        portraitKey: String(body.portraitKey ?? "auto"),
        isCompleted: Boolean(body.isCompleted ?? false),
        updatedAt: new Date(),
      })
      .where(eq(heroes.id, heroId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Hero not found" }, { status: 404 });
    }

    return NextResponse.json({ hero: updated });
  } catch (error) {
    console.error("PATCH /api/heroes/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить карточку героя" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const heroId = Number(id);
    if (!Number.isInteger(heroId) || heroId <= 0) {
      return NextResponse.json({ error: "Invalid hero id" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(heroes)
      .where(eq(heroes.id, heroId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Hero not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: heroId });
  } catch (error) {
    console.error("DELETE /api/heroes/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить карточку героя" },
      { status: 500 }
    );
  }
}
