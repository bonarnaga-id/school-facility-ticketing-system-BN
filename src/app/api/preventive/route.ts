import { NextResponse } from "next/server";
import { db } from "@/db";
import { preventiveSchedules, categories, locations, users } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function GET() {
  try {
    const checkCount = await db.select({ count: sql<number>`count(*)` }).from(preventiveSchedules);
    if (Number(checkCount[0]?.count || 0) === 0) {
      await seedDatabase();
    }

    const list = await db
      .select({
        id: preventiveSchedules.id,
        title: preventiveSchedules.title,
        frequency: preventiveSchedules.frequency,
        locationId: preventiveSchedules.locationId,
        locationName: locations.name,
        locationUnit: locations.unit,
        categoryId: preventiveSchedules.categoryId,
        categoryName: categories.name,
        categoryIcon: categories.icon,
        assignedTechnicianId: preventiveSchedules.assignedTechnicianId,
        technicianName: users.name,
        nextDueDate: preventiveSchedules.nextDueDate,
        lastDoneDate: preventiveSchedules.lastDoneDate,
        status: preventiveSchedules.status,
        checklistItems: preventiveSchedules.checklistItems,
        notes: preventiveSchedules.notes,
        createdAt: preventiveSchedules.createdAt,
      })
      .from(preventiveSchedules)
      .leftJoin(locations, eq(preventiveSchedules.locationId, locations.id))
      .leftJoin(categories, eq(preventiveSchedules.categoryId, categories.id))
      .leftJoin(users, eq(preventiveSchedules.assignedTechnicianId, users.id))
      .orderBy(preventiveSchedules.nextDueDate);

    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    console.error("GET /api/preventive error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      frequency = "bulanan",
      locationId,
      categoryId,
      assignedTechnicianId,
      nextDueDate,
      checklistItems = "[]",
      notes,
    } = body;

    if (!title || !nextDueDate) {
      return NextResponse.json({ success: false, error: "Judul dan tanggal jadwal wajib diisi" }, { status: 400 });
    }

    const inserted = await db
      .insert(preventiveSchedules)
      .values({
        title,
        frequency,
        locationId: locationId ? parseInt(locationId) : null,
        categoryId: categoryId ? parseInt(categoryId) : null,
        assignedTechnicianId: assignedTechnicianId ? parseInt(assignedTechnicianId) : null,
        nextDueDate: new Date(nextDueDate),
        status: "menunggu_jadwal",
        checklistItems: typeof checklistItems === "string" ? checklistItems : JSON.stringify(checklistItems),
        notes: notes || null,
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
