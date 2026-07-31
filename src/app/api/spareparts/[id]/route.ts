import { NextResponse } from "next/server";
import { db } from "@/db";
import { spareparts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sparepartId = parseInt(id);
    const body = await request.json();

    const {
      name,
      code,
      category,
      stockQty,
      unit,
      minStock,
      unitPrice,
      locationStored,
      addStock, // optional relative increase
    } = body;

    const currentList = await db.select().from(spareparts).where(eq(spareparts.id, sparepartId)).limit(1);
    if (currentList.length === 0) {
      return NextResponse.json({ success: false, error: "Suku cadang tidak ditemukan" }, { status: 404 });
    }
    const current = currentList[0];

    const updateFields: any = {};
    if (name) updateFields.name = name;
    if (code) updateFields.code = code;
    if (category) updateFields.category = category;
    if (unit) updateFields.unit = unit;
    if (locationStored) updateFields.locationStored = locationStored;
    if (minStock !== undefined) updateFields.minStock = parseInt(minStock);
    if (unitPrice !== undefined) updateFields.unitPrice = String(unitPrice);

    if (addStock !== undefined) {
      updateFields.stockQty = Math.max(0, current.stockQty + parseInt(addStock));
    } else if (stockQty !== undefined) {
      updateFields.stockQty = parseInt(stockQty);
    }

    const updated = await db
      .update(spareparts)
      .set(updateFields)
      .where(eq(spareparts.id, sparepartId))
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
    const sparepartId = parseInt(id);
    await db.delete(spareparts).where(eq(spareparts.id, sparepartId));
    return NextResponse.json({ success: true, message: "Suku cadang berhasil dihapus" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
