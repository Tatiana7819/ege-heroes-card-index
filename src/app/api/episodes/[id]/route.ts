import { NextResponse } from "next/server";
import { db } from "@/db";
import { insertedEpisodes } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const episodeId = Number(id);
    if (!Number.isInteger(episodeId) || episodeId <= 0) {
      return NextResponse.json({ error: "Invalid episode id" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(insertedEpisodes)
      .where(eq(insertedEpisodes.id, episodeId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: episodeId });
  } catch (error) {
    console.error("DELETE /api/episodes/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить вставной эпизод" },
      { status: 500 }
    );
  }
}
