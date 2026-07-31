import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { seedDatabase } from "@/db/seed";

export async function GET() {
  try {
    let allCategories = await db.select().from(categories);
    if (allCategories.length === 0) {
      await seedDatabase();
      allCategories = await db.select().from(categories);
    }
    return NextResponse.json({ success: true, data: allCategories });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
