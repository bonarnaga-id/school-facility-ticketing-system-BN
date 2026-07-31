import { pgTable, text, serial, timestamp, integer, boolean, numeric } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("pelapor_guru"), // 'pelapor_guru' | 'teknisi_sarpras' | 'kepala_sarpras' | 'admin'
  unitOrDepartment: text("unit_or_department").notNull().default("SDIT Yaa Bunayya"), // 'TKIT Yaa Bunayya' | 'SDIT Yaa Bunayya' | 'SMPIT Yaa Bunayya' | 'Sarpras & IT' | 'Yayasan' | 'Masjid & Umum'
  phone: text("phone").notNull().default("0812-7890-1234"),
  avatarUrl: text("avatar_url"),
  title: text("title"), // e.g. 'Guru Kelas 4A', 'Koordinator Listrik & AC', 'Kepala Sarpras SIT'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(), // 'ac_listrik', 'sanitasi', 'it_multimedia', 'meubelair', 'bangunan', 'kebersihan', 'keamanan'
  icon: text("icon").notNull().default("Wrench"),
  color: text("color").notNull().default("emerald"),
  defaultSlaHours: integer("default_sla_hours").notNull().default(24),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  unit: text("unit").notNull(), // 'TKIT', 'SDIT', 'SMPIT', 'Masjid & Serbaguna', 'Fasilitas Umum / Asrama'
  building: text("building").notNull(), // 'Gedung A (TKIT)', 'Gedung B (SDIT)', 'Gedung C (SMPIT)', 'Masjid Al-Bunayya', 'Gedung Yayasan & Kantor'
  floor: text("floor").notNull().default("Lantai 1"),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  assetCode: text("asset_code").notNull().unique(), // 'AST-AC-SD4A', 'AST-PROJ-SMPLAB', etc.
  name: text("name").notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  locationId: integer("location_id").references(() => locations.id),
  brandModel: text("brand_model"),
  serialNumber: text("serial_number"),
  condition: text("condition").notNull().default("baik"), // 'baik', 'rusak_ringan', 'rusak_berat'
  purchaseYear: integer("purchase_year"),
  estimatedValue: numeric("estimated_value", { precision: 12, scale: 2 }).default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: text("ticket_number").notNull().unique(), // 'YB-2025-0101'
  title: text("title").notNull(),
  description: text("description").notNull(),
  categoryId: integer("category_id").references(() => categories.id).notNull(),
  locationId: integer("location_id").references(() => locations.id).notNull(),
  assetId: integer("asset_id").references(() => assets.id),
  priority: text("priority").notNull().default("sedang"), // 'rendah', 'sedang', 'tinggi', 'darurat'
  status: text("status").notNull().default("menunggu_konfirmasi"), // 'menunggu_konfirmasi', 'ditugaskan', 'sedang_dikerjakan', 'menunggu_sparepart', 'selesai', 'dibatalkan'
  reporterId: integer("reporter_id").references(() => users.id),
  reporterName: text("reporter_name").notNull(),
  reporterRole: text("reporter_role").notNull().default("Guru / Pegawai"),
  reporterPhone: text("reporter_phone").notNull().default(""),
  reporterUnit: text("reporter_unit").notNull().default("SDIT Yaa Bunayya"),
  assignedTechnicianId: integer("assigned_technician_id").references(() => users.id),
  photoUrl: text("photo_url"),
  completionPhotoUrl: text("completion_photo_url"),
  actionTaken: text("action_taken"),
  estimatedCost: numeric("estimated_cost", { precision: 12, scale: 2 }).default("0"),
  actualCost: numeric("actual_cost", { precision: 12, scale: 2 }).default("0"),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  rating: integer("rating"), // 1 - 5
  feedbackComment: text("feedback_comment"),
  isPublicReport: boolean("is_public_report").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const ticketActivities = pgTable("ticket_activities", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").references(() => tickets.id, { onDelete: "cascade" }).notNull(),
  userName: text("user_name").notNull(),
  userRole: text("user_role").notNull(),
  actionType: text("action_type").notNull(), // 'status_change', 'comment', 'assigned', 'cost_update', 'photo_upload', 'rating'
  oldValue: text("old_value"),
  newValue: text("new_value"),
  note: text("note").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const spareparts = pgTable("spareparts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // 'SP-LMP-01'
  name: text("name").notNull(),
  category: text("category").notNull(), // 'Kelistrikan', 'Plumbing', 'IT', 'Perabot', 'AC'
  stockQty: integer("stock_qty").notNull().default(0),
  unit: text("unit").notNull().default("pcs"), // 'pcs', 'meter', 'roll', 'box', 'tabung'
  minStock: integer("min_stock").notNull().default(5),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull().default("0"),
  locationStored: text("location_stored").notNull().default("Gudang Sarpras Utama"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sparepartUsages = pgTable("sparepart_usages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").references(() => tickets.id, { onDelete: "cascade" }).notNull(),
  sparepartId: integer("sparepart_id").references(() => spareparts.id).notNull(),
  quantityUsed: integer("quantity_used").notNull().default(1),
  unitCost: numeric("unit_cost", { precision: 12, scale: 2 }).notNull().default("0"),
  totalCost: numeric("total_cost", { precision: 12, scale: 2 }).notNull().default("0"),
  usedAt: timestamp("used_at").defaultNow().notNull(),
  recordedBy: text("recorded_by").notNull(),
});

export const preventiveSchedules = pgTable("preventive_schedules", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  frequency: text("frequency").notNull().default("bulanan"), // 'mingguan', 'bulanan', 'triwulan', 'semesteran', 'tahunan'
  locationId: integer("location_id").references(() => locations.id),
  categoryId: integer("category_id").references(() => categories.id),
  assignedTechnicianId: integer("assigned_technician_id").references(() => users.id),
  nextDueDate: timestamp("next_due_date").notNull(),
  lastDoneDate: timestamp("last_done_date"),
  status: text("status").notNull().default("menunggu_jadwal"), // 'menunggu_jadwal', 'waktunya_inspeksi', 'terlambat', 'selesai'
  checklistItems: text("checklist_items").notNull().default("[]"), // JSON string of checklist items [{id, label, checked}]
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  link: text("link"),
  type: text("type").notNull().default("ticket_new"), // 'ticket_new', 'ticket_assigned', 'ticket_resolved', 'low_stock', 'maintenance_due'
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
