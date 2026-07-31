import { NextResponse } from "next/server";
import { db } from "@/db";
import { tickets, ticketActivities, sparepartUsages, spareparts, categories, locations, assets, users, notifications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      return NextResponse.json({ success: false, error: "ID tiket tidak valid" }, { status: 400 });
    }

    const ticketList = await db
      .select({
        id: tickets.id,
        ticketNumber: tickets.ticketNumber,
        title: tickets.title,
        description: tickets.description,
        categoryId: tickets.categoryId,
        categoryName: categories.name,
        categoryCode: categories.code,
        categoryIcon: categories.icon,
        categoryColor: categories.color,
        locationId: tickets.locationId,
        locationName: locations.name,
        locationUnit: locations.unit,
        locationBuilding: locations.building,
        assetId: tickets.assetId,
        assetName: assets.name,
        assetCode: assets.assetCode,
        priority: tickets.priority,
        status: tickets.status,
        reporterId: tickets.reporterId,
        reporterName: tickets.reporterName,
        reporterRole: tickets.reporterRole,
        reporterPhone: tickets.reporterPhone,
        reporterUnit: tickets.reporterUnit,
        assignedTechnicianId: tickets.assignedTechnicianId,
        technicianName: users.name,
        technicianAvatar: users.avatarUrl,
        technicianPhone: users.phone,
        technicianRole: users.title,
        photoUrl: tickets.photoUrl,
        completionPhotoUrl: tickets.completionPhotoUrl,
        actionTaken: tickets.actionTaken,
        estimatedCost: tickets.estimatedCost,
        actualCost: tickets.actualCost,
        dueDate: tickets.dueDate,
        completedAt: tickets.completedAt,
        rating: tickets.rating,
        feedbackComment: tickets.feedbackComment,
        isPublicReport: tickets.isPublicReport,
        createdAt: tickets.createdAt,
        updatedAt: tickets.updatedAt,
      })
      .from(tickets)
      .leftJoin(categories, eq(tickets.categoryId, categories.id))
      .leftJoin(locations, eq(tickets.locationId, locations.id))
      .leftJoin(assets, eq(tickets.assetId, assets.id))
      .leftJoin(users, eq(tickets.assignedTechnicianId, users.id))
      .where(eq(tickets.id, ticketId))
      .limit(1);

    if (ticketList.length === 0) {
      return NextResponse.json({ success: false, error: "Tiket tidak ditemukan" }, { status: 404 });
    }

    const ticket = ticketList[0];

    // Fetch activities
    const activities = await db
      .select()
      .from(ticketActivities)
      .where(eq(ticketActivities.ticketId, ticketId))
      .orderBy(desc(ticketActivities.createdAt));

    // Fetch spareparts used
    const usages = await db
      .select({
        id: sparepartUsages.id,
        sparepartId: sparepartUsages.sparepartId,
        sparepartName: spareparts.name,
        sparepartCode: spareparts.code,
        sparepartUnit: spareparts.unit,
        quantityUsed: sparepartUsages.quantityUsed,
        unitCost: sparepartUsages.unitCost,
        totalCost: sparepartUsages.totalCost,
        usedAt: sparepartUsages.usedAt,
        recordedBy: sparepartUsages.recordedBy,
      })
      .from(sparepartUsages)
      .leftJoin(spareparts, eq(sparepartUsages.sparepartId, spareparts.id))
      .where(eq(sparepartUsages.ticketId, ticketId))
      .orderBy(desc(sparepartUsages.usedAt));

    return NextResponse.json({
      success: true,
      data: {
        ...ticket,
        activities,
        sparepartUsages: usages,
      },
    });
  } catch (error: any) {
    console.error("GET /api/tickets/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticketId = parseInt(id);
    const body = await request.json();

    const {
      status,
      assignedTechnicianId,
      actionTaken,
      priority,
      completionPhotoUrl,
      actualCost,
      estimatedCost,
      notes,
      actorName = "Staf Sarpras",
      actorRole = "Teknisi Sarpras",
    } = body;

    // Fetch current ticket
    const currentList = await db.select().from(tickets).where(eq(tickets.id, ticketId)).limit(1);
    if (currentList.length === 0) {
      return NextResponse.json({ success: false, error: "Tiket tidak ditemukan" }, { status: 404 });
    }
    const current = currentList[0];

    const updateFields: any = {
      updatedAt: new Date(),
    };

    let activityCreated = false;

    // Status change
    if (status && status !== current.status) {
      updateFields.status = status;
      if (status === "selesai") {
        updateFields.completedAt = new Date();
      }

      await db.insert(ticketActivities).values({
        ticketId,
        userName: actorName,
        userRole: actorRole,
        actionType: "status_change",
        oldValue: current.status,
        newValue: status,
        note: notes || `Status tiket diubah menjadi "${status.replace(/_/g, " ").toUpperCase()}".`,
        createdAt: new Date(),
      });
      activityCreated = true;

      // Notify reporter if completed
      if (status === "selesai") {
        await db.insert(notifications).values({
          userId: current.reporterId,
          title: `Tiket Selesai: ${current.ticketNumber}`,
          message: `Fasilitas "${current.title}" telah selesai diperbaiki. Silakan berikan penilaian!`,
          link: `/tickets?id=${current.id}`,
          type: "ticket_resolved",
          isRead: false,
          createdAt: new Date(),
        });
      }
    }

    // Technician assignment change
    if (assignedTechnicianId !== undefined && assignedTechnicianId !== current.assignedTechnicianId) {
      updateFields.assignedTechnicianId = assignedTechnicianId ? parseInt(assignedTechnicianId) : null;
      if (!status && current.status === "menunggu_konfirmasi" && assignedTechnicianId) {
        updateFields.status = "ditugaskan";
      }

      let techName = "Belum Ditugaskan";
      if (assignedTechnicianId) {
        const tech = await db.select().from(users).where(eq(users.id, parseInt(assignedTechnicianId))).limit(1);
        techName = tech[0]?.name || `Teknisi #${assignedTechnicianId}`;

        // Notify the assigned technician
        await db.insert(notifications).values({
          userId: parseInt(assignedTechnicianId),
          title: `Tugas Tiket Baru: ${current.ticketNumber}`,
          message: `Anda ditugaskan menangani "${current.title}". Prioritas: ${current.priority.toUpperCase()}`,
          link: `/tickets?id=${current.id}`,
          type: "ticket_assigned",
          isRead: false,
          createdAt: new Date(),
        });
      }

      await db.insert(ticketActivities).values({
        ticketId,
        userName: actorName,
        userRole: actorRole,
        actionType: "assigned",
        oldValue: String(current.assignedTechnicianId || "Kosong"),
        newValue: techName,
        note: `Penugasan teknisi disetel ke ${techName}.`,
        createdAt: new Date(),
      });
      activityCreated = true;
    }

    if (priority && priority !== current.priority) {
      updateFields.priority = priority;
    }
    if (actionTaken !== undefined) {
      updateFields.actionTaken = actionTaken;
    }
    if (completionPhotoUrl !== undefined) {
      updateFields.completionPhotoUrl = completionPhotoUrl;
    }
    if (actualCost !== undefined) {
      updateFields.actualCost = String(actualCost);
    }
    if (estimatedCost !== undefined) {
      updateFields.estimatedCost = String(estimatedCost);
    }

    // If custom note provided but no activity created yet
    if (notes && !activityCreated) {
      await db.insert(ticketActivities).values({
        ticketId,
        userName: actorName,
        userRole: actorRole,
        actionType: "comment",
        oldValue: null,
        newValue: null,
        note: notes,
        createdAt: new Date(),
      });
    }

    const updated = await db
      .update(tickets)
      .set(updateFields)
      .where(eq(tickets.id, ticketId))
      .returning();

    return NextResponse.json({ success: true, data: updated[0] });
  } catch (error: any) {
    console.error("PATCH /api/tickets/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticketId = parseInt(id);

    // Delete ticket (activities & usages cascade)
    await db.delete(tickets).where(eq(tickets.id, ticketId));
    return NextResponse.json({ success: true, message: "Tiket berhasil dihapus" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
