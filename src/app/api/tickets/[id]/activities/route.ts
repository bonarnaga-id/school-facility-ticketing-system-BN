import { NextResponse } from "next/server";
import { db } from "@/db";
import { ticketActivities } from "@/db/schema";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticketId = parseInt(id);
    const body = await request.json();

    const { userName = "Pengguna", userRole = "Staf", note, actionType = "comment" } = body;

    if (!note || note.trim() === "") {
      return NextResponse.json({ success: false, error: "Pesan komentar tidak boleh kosong" }, { status: 400 });
    }

    const inserted = await db
      .insert(ticketActivities)
      .values({
        ticketId,
        userName,
        userRole,
        actionType,
        note: note.trim(),
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
