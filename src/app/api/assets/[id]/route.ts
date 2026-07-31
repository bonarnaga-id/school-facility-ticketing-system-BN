import { NextResponse } from "next/server";
import { db } from "@/db";
import { assets, categories, locations, tickets } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const assetId = parseInt(id);

    const assetList = await db
      .select({
        id: assets.id,
        assetCode: assets.assetCode,
        name: assets.name,
        categoryId: assets.categoryId,
        categoryName: categories.name,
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
      .where(eq(assets.id, assetId))
      .limit(1);

    if (assetList.length === 0) {
      return NextResponse.json({ success: false, error: "Aset tidak ditemukan" }, { status: 404 });
    }

    // Get linked tickets
    const ticketHistory = await db
      .select({
        id: tickets.id,
        ticketNumber: tickets.ticketNumber,
        title: tickets.title,
        status: tickets.status,
        priority: tickets.priority,
        actualCost: tickets.actualCost,
        createdAt: tickets.createdAt,
        completedAt: tickets.completedAt,
      })
      .from(tickets)
      .where(eq(tickets.assetId, assetId))
      .orderBy(desc(tickets.createdAt));

    return NextResponse.json({
      success: true,
      data: {
        ...assetList[0],
        ticketHistory,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const assetId = parseInt(id);
    const body = await request.json();

    const {
      name,
      assetCode,
      categoryId,
      locationId,
      brandModel,
      serialNumber,
      condition,
      purchaseYear,
      estimatedValue,
      notes,
    } = body;

    const updateFields: any = {};
    if (name) updateFields.name = name;
    if (assetCode) updateFields.assetCode = assetCode;
    if (categoryId) updateFields.categoryId = parseInt(categoryId);
    if (locationId) updateFields.locationId = parseInt(locationId);
    if (brandModel !== undefined) updateFields.brandModel = brandModel;
    if (serialNumber !== undefined) updateFields.serialNumber = serialNumber;
    if (condition) updateFields.condition = condition;
    if (purchaseYear !== undefined) updateFields.purchaseYear = parseInt(purchaseYear) || null;
    if (estimatedValue !== undefined) updateFields.estimatedValue = String(estimatedValue);
    if (notes !== undefined) updateFields.notes = notes;

    const updated = await db
      .update(assets)
      .set(updateFields)
      .where(eq(assets.id, assetId))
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
    const assetId = parseInt(id);
    await db.delete(assets).where(eq(assets.id, assetId));
    return NextResponse.json({ success: true, message: "Aset berhasil dihapus" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
