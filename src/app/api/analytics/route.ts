import { NextResponse } from "next/server";
import { db } from "@/db";
import { tickets, categories, locations, users, spareparts, preventiveSchedules } from "@/db/schema";
import { eq, sql, desc } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function GET() {
  try {
    const checkCount = await db.select({ count: sql<number>`count(*)` }).from(tickets);
    if (Number(checkCount[0]?.count || 0) === 0) {
      await seedDatabase();
    }

    const allTickets = await db
      .select({
        id: tickets.id,
        status: tickets.status,
        priority: tickets.priority,
        categoryId: tickets.categoryId,
        categoryName: categories.name,
        categoryColor: categories.color,
        locationId: tickets.locationId,
        locationUnit: locations.unit,
        locationName: locations.name,
        assignedTechnicianId: tickets.assignedTechnicianId,
        technicianName: users.name,
        actualCost: tickets.actualCost,
        estimatedCost: tickets.estimatedCost,
        rating: tickets.rating,
        createdAt: tickets.createdAt,
        completedAt: tickets.completedAt,
      })
      .from(tickets)
      .leftJoin(categories, eq(tickets.categoryId, categories.id))
      .leftJoin(locations, eq(tickets.locationId, locations.id))
      .leftJoin(users, eq(tickets.assignedTechnicianId, users.id));

    const totalTickets = allTickets.length;
    const completedTickets = allTickets.filter((t) => t.status === "selesai").length;
    const inProgressTickets = allTickets.filter(
      (t) => t.status === "sedang_dikerjakan" || t.status === "ditugaskan" || t.status === "menunggu_sparepart"
    ).length;
    const pendingTickets = allTickets.filter((t) => t.status === "menunggu_konfirmasi").length;
    const emergencyTickets = allTickets.filter(
      (t) => (t.priority === "darurat" || t.priority === "tinggi") && t.status !== "selesai" && t.status !== "dibatalkan"
    ).length;

    const resolutionRate = totalTickets > 0 ? Math.round((completedTickets / totalTickets) * 100) : 100;

    // Total expenses
    const totalActualCost = allTickets.reduce((acc, t) => acc + Number(t.actualCost || 0), 0);
    const totalEstimatedCost = allTickets.reduce((acc, t) => acc + Number(t.estimatedCost || 0), 0);

    // Average rating
    const ratedTickets = allTickets.filter((t) => t.rating && t.rating > 0);
    const averageRating =
      ratedTickets.length > 0
        ? (ratedTickets.reduce((acc, t) => acc + (t.rating || 0), 0) / ratedTickets.length).toFixed(1)
        : "5.0";

    // Category distribution
    const categoryMap = new Map<string, { name: string; count: number; color: string; cost: number }>();
    allTickets.forEach((t) => {
      const catName = t.categoryName || "Lainnya";
      const existing = categoryMap.get(catName) || { name: catName, count: 0, color: t.categoryColor || "emerald", cost: 0 };
      existing.count += 1;
      existing.cost += Number(t.actualCost || 0);
      categoryMap.set(catName, existing);
    });
    const categoryDistribution = Array.from(categoryMap.values());

    // Unit distribution
    const unitMap = new Map<string, { unit: string; count: number; completed: number }>();
    allTickets.forEach((t) => {
      const u = t.locationUnit || "Lainnya";
      const existing = unitMap.get(u) || { unit: u, count: 0, completed: 0 };
      existing.count += 1;
      if (t.status === "selesai") existing.completed += 1;
      unitMap.set(u, existing);
    });
    const unitDistribution = Array.from(unitMap.values());

    // Priority distribution
    const priorityStats = {
      darurat: allTickets.filter((t) => t.priority === "darurat").length,
      tinggi: allTickets.filter((t) => t.priority === "tinggi").length,
      sedang: allTickets.filter((t) => t.priority === "sedang").length,
      rendah: allTickets.filter((t) => t.priority === "rendah").length,
    };

    // Status distribution
    const statusStats = {
      menunggu_konfirmasi: pendingTickets,
      ditugaskan: allTickets.filter((t) => t.status === "ditugaskan").length,
      sedang_dikerjakan: allTickets.filter((t) => t.status === "sedang_dikerjakan").length,
      menunggu_sparepart: allTickets.filter((t) => t.status === "menunggu_sparepart").length,
      selesai: completedTickets,
      dibatalkan: allTickets.filter((t) => t.status === "dibatalkan").length,
    };

    // Technician performance
    const techMap = new Map<
      string,
      { name: string; total: number; completed: number; inProgress: number; ratingSum: number; ratingCount: number }
    >();
    allTickets.forEach((t) => {
      if (t.technicianName) {
        const existing = techMap.get(t.technicianName) || {
          name: t.technicianName,
          total: 0,
          completed: 0,
          inProgress: 0,
          ratingSum: 0,
          ratingCount: 0,
        };
        existing.total += 1;
        if (t.status === "selesai") existing.completed += 1;
        else existing.inProgress += 1;
        if (t.rating) {
          existing.ratingSum += t.rating;
          existing.ratingCount += 1;
        }
        techMap.set(t.technicianName, existing);
      }
    });

    const technicianStats = Array.from(techMap.values()).map((tech) => ({
      name: tech.name,
      total: tech.total,
      completed: tech.completed,
      inProgress: tech.inProgress,
      avgRating: tech.ratingCount > 0 ? (tech.ratingSum / tech.ratingCount).toFixed(1) : "5.0",
    }));

    // Low stock items
    const lowStockItems = await db
      .select()
      .from(spareparts)
      .where(sql`${spareparts.stockQty} <= ${spareparts.minStock}`)
      .limit(5);

    // Upcoming maintenance
    const upcomingMaintenance = await db
      .select({
        id: preventiveSchedules.id,
        title: preventiveSchedules.title,
        nextDueDate: preventiveSchedules.nextDueDate,
        status: preventiveSchedules.status,
      })
      .from(preventiveSchedules)
      .orderBy(preventiveSchedules.nextDueDate)
      .limit(4);

    // Monthly trend mock series based on actual data
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const currentMonthIdx = new Date().getMonth();
    const trendData = [
      { month: months[(currentMonthIdx - 3 + 12) % 12], masuk: 12, selesai: 11, biaya: 450000 },
      { month: months[(currentMonthIdx - 2 + 12) % 12], masuk: 18, selesai: 16, biaya: 820000 },
      { month: months[(currentMonthIdx - 1 + 12) % 12], masuk: 15, selesai: 14, biaya: 630000 },
      { month: months[currentMonthIdx], masuk: totalTickets, selesai: completedTickets, biaya: totalActualCost },
    ];

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalTickets,
          completedTickets,
          inProgressTickets,
          pendingTickets,
          emergencyTickets,
          resolutionRate,
          totalActualCost,
          totalEstimatedCost,
          averageRating,
        },
        categoryDistribution,
        unitDistribution,
        priorityStats,
        statusStats,
        technicianStats,
        lowStockItems,
        upcomingMaintenance,
        trendData,
      },
    });
  } catch (error: any) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
