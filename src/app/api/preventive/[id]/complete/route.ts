import { NextResponse } from "next/server";
import { db } from "@/db";
import { preventiveSchedules } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scheduleId = parseInt(id);

    const list = await db.select().from(preventiveSchedules).where(eq(preventiveSchedules.id, scheduleId)).limit(1);
    if (list.length === 0) {
      return NextResponse.json({ success: false, error: "Jadwal tidak ditemukan" }, { status: 404 });
    }

    const item = list[0];
    const now = new Date();
    let nextDate = new Date();

    if (item.frequency === "mingguan") {
      nextDate.setDate(now.getDate() + 7);
    } else if (item.frequency === "bulanan") {
      nextDate.setMonth(now.getMonth() + 1);
    } else if (item.frequency === "triwulan") {
      nextDate.setMonth(now.getMonth() + 3);
    } else if (item.frequency === "semesteran") {
      nextDate.setMonth(now.getMonth() + 6);
    } else {
      nextDate.setFullYear(now.getFullYear() + 1);
    }

    // Reset checklist items to unchecked for next cycle
    let nextChecklist = "[]";
    try {
      const parsed = JSON.parse(item.checklistItems || "[]");
      const reset = parsed.map((c: any) => ({ ...c, checked: false }));
      nextChecklist = JSON.stringify(reset);
    } catch {
      nextChecklist = "[]";
    }

    const updated = await db
      .update(preventiveSchedules)
      .set({
        lastDoneDate: now,
        nextDueDate: nextDate,
        status: "menunggu_jadwal",
        checklistItems: nextChecklist,
      })
      .where(eq(preventiveSchedules.id, scheduleId))
      .returning();

    return NextResponse.json({ success: true, data: updated[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
