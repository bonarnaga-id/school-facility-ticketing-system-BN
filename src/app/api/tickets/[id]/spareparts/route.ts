import { NextResponse } from "next/server";
import { db } from "@/db";
import { spareparts, sparepartUsages, tickets, ticketActivities } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticketId = parseInt(id);
    const body = await request.json();

    const { sparepartId, quantityUsed = 1, recordedBy = "Teknisi Sarpras" } = body;

    if (!sparepartId) {
      return NextResponse.json({ success: false, error: "Pilih suku cadang terlebih dahulu" }, { status: 400 });
    }

    // Get sparepart info
    const spResult = await db.select().from(spareparts).where(eq(spareparts.id, parseInt(sparepartId))).limit(1);
    if (spResult.length === 0) {
      return NextResponse.json({ success: false, error: "Suku cadang tidak ditemukan" }, { status: 404 });
    }

    const sp = spResult[0];
    const qty = parseInt(quantityUsed) || 1;
    const unitPriceNum = Number(sp.unitPrice || 0);
    const totalCostNum = unitPriceNum * qty;

    // 1. Insert into sparepart_usages
    const insertedUsage = await db
      .insert(sparepartUsages)
      .values({
        ticketId,
        sparepartId: sp.id,
        quantityUsed: qty,
        unitCost: String(unitPriceNum),
        totalCost: String(totalCostNum),
        usedAt: new Date(),
        recordedBy,
      })
      .returning();

    // 2. Reduce stock in spareparts table
    const newStock = Math.max(0, sp.stockQty - qty);
    await db
      .update(spareparts)
      .set({ stockQty: newStock })
      .where(eq(spareparts.id, sp.id));

    // 3. Update actualCost in tickets
    const ticketResult = await db.select().from(tickets).where(eq(tickets.id, ticketId)).limit(1);
    if (ticketResult.length > 0) {
      const currentActualCost = Number(ticketResult[0].actualCost || 0);
      const newActualCost = currentActualCost + totalCostNum;
      await db
        .update(tickets)
        .set({ actualCost: String(newActualCost), updatedAt: new Date() })
        .where(eq(tickets.id, ticketId));
    }

    // 4. Insert activity log
    await db.insert(ticketActivities).values({
      ticketId,
      userName: recordedBy,
      userRole: "Teknisi Sarpras",
      actionType: "cost_update",
      oldValue: null,
      newValue: `${qty} ${sp.unit} ${sp.name}`,
      note: `Penggunaan suku cadang: ${qty} ${sp.unit} ${sp.name} (Rp ${totalCostNum.toLocaleString("id-ID")}). Stok tersisa: ${newStock} ${sp.unit}.`,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, data: insertedUsage[0] });
  } catch (error: any) {
    console.error("POST sparepart usage error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
