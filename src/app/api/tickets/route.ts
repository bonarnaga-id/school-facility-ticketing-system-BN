import { NextResponse } from "next/server";
import { db } from "@/db";
import { tickets, ticketActivities, categories, locations, assets, users, notifications } from "@/db/schema";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const categoryId = searchParams.get("categoryId");
    const locationId = searchParams.get("locationId");
    const unit = searchParams.get("unit");
    const assignedTechnicianId = searchParams.get("technicianId");
    const search = searchParams.get("search");
    const reporterId = searchParams.get("reporterId");
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 100;

    // Check if tickets table is empty, auto-seed
    const checkCount = await db.select({ count: sql<number>`count(*)` }).from(tickets);
    if (Number(checkCount[0]?.count || 0) === 0) {
      await seedDatabase();
    }

    const conditions = [];

    if (status && status !== "semua") {
      conditions.push(eq(tickets.status, status));
    }
    if (priority && priority !== "semua") {
      conditions.push(eq(tickets.priority, priority));
    }
    if (categoryId && categoryId !== "semua") {
      conditions.push(eq(tickets.categoryId, parseInt(categoryId)));
    }
    if (locationId && locationId !== "semua") {
      conditions.push(eq(tickets.locationId, parseInt(locationId)));
    }
    if (assignedTechnicianId && assignedTechnicianId !== "semua") {
      conditions.push(eq(tickets.assignedTechnicianId, parseInt(assignedTechnicianId)));
    }
    if (reporterId && reporterId !== "semua") {
      conditions.push(eq(tickets.reporterId, parseInt(reporterId)));
    }
    if (search && search.trim() !== "") {
      const q = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(tickets.ticketNumber, q),
          ilike(tickets.title, q),
          ilike(tickets.description, q),
          ilike(tickets.reporterName, q)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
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
      .where(whereClause)
      .orderBy(desc(tickets.createdAt))
      .limit(limit);

    // Optional unit filter on location
    let filtered = results;
    if (unit && unit !== "semua") {
      filtered = results.filter((r) => r.locationUnit === unit || r.reporterUnit === unit);
    }

    return NextResponse.json({ success: true, data: filtered });
  } catch (error: any) {
    console.error("GET /api/tickets error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      categoryId,
      locationId,
      assetId,
      priority = "sedang",
      reporterId,
      reporterName = "Pelapor Sekolah",
      reporterRole = "Guru / Pegawai",
      reporterPhone = "",
      reporterUnit = "SDIT Yaa Bunayya",
      assignedTechnicianId,
      photoUrl,
      estimatedCost = "0",
      isPublicReport = false,
    } = body;

    if (!title || !description || !categoryId || !locationId) {
      return NextResponse.json(
        { success: false, error: "Judul, deskripsi, kategori, dan lokasi wajib diisi." },
        { status: 400 }
      );
    }

    // Generate random sequential ticket number
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(tickets);
    const seqNum = Number(countResult[0]?.count || 0) + 101;
    const year = new Date().getFullYear();
    const ticketNumber = `YB-${year}-${String(seqNum).padStart(4, "0")}`;

    // Compute SLA due date
    const categoryResult = await db.select().from(categories).where(eq(categories.id, parseInt(categoryId))).limit(1);
    const slaHours = categoryResult[0]?.defaultSlaHours || 24;
    let multiplier = 1;
    if (priority === "darurat") multiplier = 0.25; // 6 hours
    else if (priority === "tinggi") multiplier = 0.5; // 12 hours
    else if (priority === "rendah") multiplier = 2; // 48 hours

    const dueDate = new Date(Date.now() + slaHours * multiplier * 60 * 60 * 1000);

    const initialStatus = assignedTechnicianId ? "ditugaskan" : "menunggu_konfirmasi";

    const insertedTickets = await db
      .insert(tickets)
      .values({
        ticketNumber,
        title,
        description,
        categoryId: parseInt(categoryId),
        locationId: parseInt(locationId),
        assetId: assetId ? parseInt(assetId) : null,
        priority,
        status: initialStatus,
        reporterId: reporterId ? parseInt(reporterId) : null,
        reporterName,
        reporterRole,
        reporterPhone,
        reporterUnit,
        assignedTechnicianId: assignedTechnicianId ? parseInt(assignedTechnicianId) : null,
        photoUrl: photoUrl || null,
        estimatedCost: estimatedCost ? String(estimatedCost) : "0",
        actualCost: "0",
        dueDate,
        isPublicReport: Boolean(isPublicReport),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    const createdTicket = insertedTickets[0];

    // Create initial activity log
    await db.insert(ticketActivities).values({
      ticketId: createdTicket.id,
      userName: reporterName,
      userRole: reporterRole,
      actionType: "status_change",
      oldValue: null,
      newValue: initialStatus,
      note: `Tiket bantuan sarpras dibuat dengan prioritas ${priority.toUpperCase()}. Lokasi: ${locationId}.`,
      createdAt: new Date(),
    });

    // Create notification for Sarpras
    await db.insert(notifications).values({
      userId: null,
      title: `Tiket Baru: ${title.slice(0, 45)}...`,
      message: `${reporterName} (${reporterUnit}) melaporkan kendala di fasilitas sekolah. Kode: ${ticketNumber}`,
      link: `/tickets?id=${createdTicket.id}`,
      type: "ticket_new",
      isRead: false,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, data: createdTicket });
  } catch (error: any) {
    console.error("POST /api/tickets error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
