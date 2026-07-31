import { NextResponse } from "next/server";
import { db } from "@/db";
import { tickets, ticketActivities } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticketId = parseInt(id);
    const body = await request.json();

    const { rating, feedbackComment, reporterName = "Pelapor" } = body;

    const ratingNum = Math.min(5, Math.max(1, parseInt(rating) || 5));

    const updated = await db
      .update(tickets)
      .set({
        rating: ratingNum,
        feedbackComment: feedbackComment || null,
        updatedAt: new Date(),
      })
      .where(eq(tickets.id, ticketId))
      .returning();

    await db.insert(ticketActivities).values({
      ticketId,
      userName: reporterName,
      userRole: "Pelapor Fasilitas",
      actionType: "rating",
      oldValue: null,
      newValue: `${ratingNum} Bintang`,
      note: `Pelapor memberikan ulasan ${ratingNum}/5 bintang: "${feedbackComment || "Puas dengan perbaikan"}"`,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, data: updated[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
