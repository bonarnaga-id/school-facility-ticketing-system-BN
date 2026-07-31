import { NextResponse } from "next/server";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    let list;
    if (userId) {
      list = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, parseInt(userId)))
        .orderBy(desc(notifications.createdAt))
        .limit(20);
    } else {
      list = await db
        .select()
        .from(notifications)
        .orderBy(desc(notifications.createdAt))
        .limit(20);
    }

    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, isRead = true, markAll = false } = body;

    if (markAll) {
      await db.update(notifications).set({ isRead: true });
      return NextResponse.json({ success: true, message: "Semua notifikasi ditandai dibaca" });
    }

    if (id) {
      await db
        .update(notifications)
        .set({ isRead })
        .where(eq(notifications.id, parseInt(id)));
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
