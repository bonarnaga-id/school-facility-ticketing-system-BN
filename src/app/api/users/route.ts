import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { seedDatabase } from "@/db/seed";

export async function GET() {
  try {
    let allUsers = await db.select().from(users);
    if (allUsers.length === 0) {
      await seedDatabase();
      allUsers = await db.select().from(users);
    }
    return NextResponse.json({ success: true, data: allUsers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
