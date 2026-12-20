import { NextResponse } from "next/server";
import { db } from "@/db";
import { works } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const workId = Number(id);
    if (!Number.isInteger(workId) || workId <= 0) {
      return NextResponse.json({ error: "Invalid work id" }, { status: 400 });
    }

    const body = await request.json();
    const isCompleted = Boolean(body.isCompleted);
    const victoryReaction =
      typeof body.victoryReaction === "string" ? body.victoryReaction : null;

    const [updated] = await db
      .update(works)
      .set({
        isCompleted,
        victoryReaction: isCompleted ? victoryReaction : null,
        completedAt: isCompleted ? new Date() : null,
      })
      .where(eq(works.id, workId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Work not found" }, { status: 404 });
    }

    return NextResponse.json({ work: updated });
  } catch (error) {
    console.error("PATCH /api/works/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить статус произведения" },
      { status: 500 }
    );
  }
}
