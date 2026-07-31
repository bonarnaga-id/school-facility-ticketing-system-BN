import { NextResponse } from "next/server";
import { db } from "@/db";
import { spareparts, sparepartUsages, tickets } from "@/db/schema";
import { eq, or, ilike, desc, sql } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const checkCount = await db.select({ count: sql<number>`count(*)` }).from(spareparts);
    if (Number(checkCount[0]?.count || 0) === 0) {
      await seedDatabase();
    }

    const conditions = [];
    if (category && category !== "semua") {
      conditions.push(eq(spareparts.category, category));
    }
    if (search && search.trim() !== "") {
      const q = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(spareparts.code, q),
          ilike(spareparts.name, q),
          ilike(spareparts.locationStored, q)
        )
      );
    }

    const whereClause = conditions.length > 0 ? or(...conditions) : undefined;

    const list = await db
      .select()
      .from(spareparts)
      .where(whereClause)
      .orderBy(desc(spareparts.createdAt));

    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      code,
      name,
      category = "Kelistrikan",
      stockQty = 0,
      unit = "pcs",
      minStock = 5,
      unitPrice = "0",
      locationStored = "Gudang Sarpras Utama",
    } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: "Nama suku cadang wajib diisi" }, { status: 400 });
    }

    let finalCode = code;
    if (!finalCode || finalCode.trim() === "") {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      finalCode = `SP-${String(name).slice(0, 3).toUpperCase()}-${randomSuffix}`;
    }

    const inserted = await db
      .insert(spareparts)
      .values({
        code: finalCode,
        name,
        category,
        stockQty: parseInt(stockQty) || 0,
        unit,
        minStock: parseInt(minStock) || 5,
        unitPrice: String(unitPrice),
        locationStored,
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
