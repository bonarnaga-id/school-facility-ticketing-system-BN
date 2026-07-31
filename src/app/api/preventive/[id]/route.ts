import { NextResponse } from "next/server";
import { db } from "@/db";
import { preventiveSchedules } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scheduleId = parseInt(id);
    const body = await request.json();

    const {
      title,
      frequency,
      locationId,
      categoryId,
      assignedTechnicianId,
      nextDueDate,
      status,
      checklistItems,
      notes,
    } = body;

    const updateFields: any = {};
    if (title) updateFields.title = title;
    if (frequency) updateFields.frequency = frequency;
    if (locationId !== undefined) updateFields.locationId = locationId ? parseInt(locationId) : null;
    if (categoryId !== undefined) updateFields.categoryId = categoryId ? parseInt(categoryId) : null;
    if (assignedTechnicianId !== undefined) updateFields.assignedTechnicianId = assignedTechnicianId ? parseInt(assignedTechnicianId) : null;
    if (nextDueDate) updateFields.nextDueDate = new Date(nextDueDate);
    if (status) updateFields.status = status;
    if (checklistItems !== undefined) {
      updateFields.checklistItems = typeof checklistItems === "string" ? checklistItems : JSON.stringify(checklistItems);
    }
    if (notes !== undefined) updateFields.notes = notes;

    const updated = await db
      .update(preventiveSchedules)
      .set(updateFields)
      .where(eq(preventiveSchedules.id, scheduleId))
      .returning();

    return NextResponse.json({ success: true, data: updated[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scheduleId = parseInt(id);
    await db.delete(preventiveSchedules).where(eq(preventiveSchedules.id, scheduleId));
    return NextResponse.json({ success: true, message: "Jadwal pemeliharaan berhasil dihapus" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
