import { NextResponse } from "next/server";
import { db } from "@/db";
import { toponyms } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const toponymId = Number(id);
    if (!Number.isInteger(toponymId) || toponymId <= 0) {
      return NextResponse.json({ error: "Invalid toponym id" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(toponyms)
      .where(eq(toponyms.id, toponymId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: toponymId });
  } catch (error) {
    console.error("DELETE /api/toponyms/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить топоним" },
      { status: 500 }
    );
  }
}
