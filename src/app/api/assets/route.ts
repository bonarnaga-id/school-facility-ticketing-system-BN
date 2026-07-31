import { NextResponse } from "next/server";
import { db } from "@/db";
import { assets, categories, locations, tickets } from "@/db/schema";
import { eq, and, or, ilike, desc, sql } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const locationId = searchParams.get("locationId");
    const condition = searchParams.get("condition");
    const search = searchParams.get("search");

    const checkCount = await db.select({ count: sql<number>`count(*)` }).from(assets);
    if (Number(checkCount[0]?.count || 0) === 0) {
      await seedDatabase();
    }

    const conditions = [];
    if (categoryId && categoryId !== "semua") {
      conditions.push(eq(assets.categoryId, parseInt(categoryId)));
    }
    if (locationId && locationId !== "semua") {
      conditions.push(eq(assets.locationId, parseInt(locationId)));
    }
    if (condition && condition !== "semua") {
      conditions.push(eq(assets.condition, condition));
    }
    if (search && search.trim() !== "") {
      const q = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(assets.assetCode, q),
          ilike(assets.name, q),
          ilike(assets.brandModel, q),
          ilike(assets.notes, q)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const list = await db
      .select({
        id: assets.id,
        assetCode: assets.assetCode,
        name: assets.name,
        categoryId: assets.categoryId,
        categoryName: categories.name,
        categoryIcon: categories.icon,
        locationId: assets.locationId,
        locationName: locations.name,
        locationUnit: locations.unit,
        locationBuilding: locations.building,
        brandModel: assets.brandModel,
        serialNumber: assets.serialNumber,
        condition: assets.condition,
        purchaseYear: assets.purchaseYear,
        estimatedValue: assets.estimatedValue,
        notes: assets.notes,
        createdAt: assets.createdAt,
      })
      .from(assets)
      .leftJoin(categories, eq(assets.categoryId, categories.id))
      .leftJoin(locations, eq(assets.locationId, locations.id))
      .where(whereClause)
      .orderBy(desc(assets.createdAt));

    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    console.error("GET /api/assets error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      assetCode,
      categoryId,
      locationId,
      brandModel,
      serialNumber,
      condition = "baik",
      purchaseYear = new Date().getFullYear(),
      estimatedValue = "0",
      notes,
    } = body;

    if (!name || !categoryId || !locationId) {
      return NextResponse.json(
        { success: false, error: "Nama aset, kategori, dan lokasi penempatan wajib diisi" },
        { status: 400 }
      );
    }

    // Auto-generate code if empty
    let finalCode = assetCode;
    if (!finalCode || finalCode.trim() === "") {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      finalCode = `AST-${String(name).slice(0, 3).toUpperCase()}-${randomSuffix}`;
    }

    const inserted = await db
      .insert(assets)
      .values({
        assetCode: finalCode,
        name,
        categoryId: parseInt(categoryId),
        locationId: parseInt(locationId),
        brandModel: brandModel || null,
        serialNumber: serialNumber || null,
        condition,
        purchaseYear: purchaseYear ? parseInt(purchaseYear) : null,
        estimatedValue: estimatedValue ? String(estimatedValue) : "0",
        notes: notes || null,
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
