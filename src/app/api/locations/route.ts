import { NextResponse } from "next/server";
import { db } from "@/db";
import { locations } from "@/db/schema";
import { seedDatabase } from "@/db/seed";

export async function GET() {
  try {
    let allLocations = await db.select().from(locations);
    if (allLocations.length === 0) {
      await seedDatabase();
      allLocations = await db.select().from(locations);
    }
    return NextResponse.json({ success: true, data: allLocations });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, unit, building, floor, description } = body;
    if (!name || !unit || !building) {
      return NextResponse.json({ success: false, error: "Nama, unit, dan gedung wajib diisi" }, { status: 400 });
    }

    const inserted = await db
      .insert(locations)
      .values({
        name,
        unit,
        building,
        floor: floor || "Lantai 1",
        description: description || null,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
