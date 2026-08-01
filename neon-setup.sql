-- ============================================================
-- SIT Yaa Bunayya Palembang — Facility Ticketing System
-- Neon PostgreSQL: Schema + Sample Data
-- ============================================================
-- How to use:
--   1. Open your Neon project at https://console.neon.tech/
--   2. Go to SQL Editor
--   3. Paste everything below and click Run
-- ============================================================

-- ========================
-- 1. SCHEMA (Tables)
-- ========================

CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"role" text DEFAULT 'pelapor_guru' NOT NULL,
	"unit_or_department" text DEFAULT 'SDIT Yaa Bunayya' NOT NULL,
	"phone" text DEFAULT '0812-7890-1234' NOT NULL,
	"avatar_url" text,
	"title" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

CREATE TABLE IF NOT EXISTS "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"icon" text DEFAULT 'Wrench' NOT NULL,
	"color" text DEFAULT 'emerald' NOT NULL,
	"default_sla_hours" integer DEFAULT 24 NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "categories_code_unique" UNIQUE("code")
);

CREATE TABLE IF NOT EXISTS "locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"unit" text NOT NULL,
	"building" text NOT NULL,
	"floor" text DEFAULT 'Lantai 1' NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"asset_code" text NOT NULL,
	"name" text NOT NULL,
	"category_id" integer,
	"location_id" integer,
	"brand_model" text,
	"serial_number" text,
	"condition" text DEFAULT 'baik' NOT NULL,
	"purchase_year" integer,
	"estimated_value" numeric(12, 2) DEFAULT '0',
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "assets_asset_code_unique" UNIQUE("asset_code")
);

CREATE TABLE IF NOT EXISTS "tickets" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_number" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category_id" integer NOT NULL,
	"location_id" integer NOT NULL,
	"asset_id" integer,
	"priority" text DEFAULT 'sedang' NOT NULL,
	"status" text DEFAULT 'menunggu_konfirmasi' NOT NULL,
	"reporter_id" integer,
	"reporter_name" text NOT NULL,
	"reporter_role" text DEFAULT 'Guru / Pegawai' NOT NULL,
	"reporter_phone" text DEFAULT '' NOT NULL,
	"reporter_unit" text DEFAULT 'SDIT Yaa Bunayya' NOT NULL,
	"assigned_technician_id" integer,
	"photo_url" text,
	"completion_photo_url" text,
	"action_taken" text,
	"estimated_cost" numeric(12, 2) DEFAULT '0',
	"actual_cost" numeric(12, 2) DEFAULT '0',
	"due_date" timestamp,
	"completed_at" timestamp,
	"rating" integer,
	"feedback_comment" text,
	"is_public_report" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tickets_ticket_number_unique" UNIQUE("ticket_number")
);

CREATE TABLE IF NOT EXISTS "ticket_activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_id" integer NOT NULL,
	"user_name" text NOT NULL,
	"user_role" text NOT NULL,
	"action_type" text NOT NULL,
	"old_value" text,
	"new_value" text,
	"note" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "spareparts" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"stock_qty" integer DEFAULT 0 NOT NULL,
	"unit" text DEFAULT 'pcs' NOT NULL,
	"min_stock" integer DEFAULT 5 NOT NULL,
	"unit_price" numeric(12, 2) DEFAULT '0' NOT NULL,
	"location_stored" text DEFAULT 'Gudang Sarpras Utama' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "spareparts_code_unique" UNIQUE("code")
);

CREATE TABLE IF NOT EXISTS "sparepart_usages" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_id" integer NOT NULL,
	"sparepart_id" integer NOT NULL,
	"quantity_used" integer DEFAULT 1 NOT NULL,
	"unit_cost" numeric(12, 2) DEFAULT '0' NOT NULL,
	"total_cost" numeric(12, 2) DEFAULT '0' NOT NULL,
	"used_at" timestamp DEFAULT now() NOT NULL,
	"recorded_by" text NOT NULL
);

CREATE TABLE IF NOT EXISTS "preventive_schedules" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"frequency" text DEFAULT 'bulanan' NOT NULL,
	"location_id" integer,
	"category_id" integer,
	"assigned_technician_id" integer,
	"next_due_date" timestamp NOT NULL,
	"last_done_date" timestamp,
	"status" text DEFAULT 'menunggu_jadwal' NOT NULL,
	"checklist_items" text DEFAULT '[]' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"link" text,
	"type" text DEFAULT 'ticket_new' NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

-- Foreign Keys
ALTER TABLE "assets" ADD CONSTRAINT "assets_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "assets" ADD CONSTRAINT "assets_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "preventive_schedules" ADD CONSTRAINT "preventive_schedules_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "preventive_schedules" ADD CONSTRAINT "preventive_schedules_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "preventive_schedules" ADD CONSTRAINT "preventive_schedules_assigned_technician_id_users_id_fk" FOREIGN KEY ("assigned_technician_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "sparepart_usages" ADD CONSTRAINT "sparepart_usages_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "sparepart_usages" ADD CONSTRAINT "sparepart_usages_sparepart_id_spareparts_id_fk" FOREIGN KEY ("sparepart_id") REFERENCES "public"."spareparts"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "ticket_activities" ADD CONSTRAINT "ticket_activities_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_reporter_id_users_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_assigned_technician_id_users_id_fk" FOREIGN KEY ("assigned_technician_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;

-- ========================
-- 2. SEED DATA
-- ========================

-- ---- USERS ----
INSERT INTO "users" ("id","name","email","role","unit_or_department","phone","avatar_url","title","is_active") VALUES
(1,'Ustadzah Sarah Nurhaliza, S.Pd','sarah.guru@yaabunayya.sch.id','pelapor_guru','SDIT Yaa Bunayya','0812-7123-4501','https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80','Wali Kelas 4A - SDIT',true),
(2,'Pak Ahmad Fauzi','fauzi.teknisi@yaabunayya.sch.id','teknisi_sarpras','Sarpras & IT','0813-6890-1122','https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80','Koordinator Teknisi Listrik & Pendingin',true),
(3,'Pak Bambang Irawan','bambang.sarpras@yaabunayya.sch.id','teknisi_sarpras','Sarpras & IT','0852-6789-3344','https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80','Teknisi Sipil, Meja/Kursi & Sanitasi',true),
(4,'Ustadz Ridwan Hakim, S.Kom','ridwan.it@yaabunayya.sch.id','teknisi_sarpras','Sarpras & IT','0821-8899-7711','https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80','Staf IT & Multimedia Sekolah',true),
(5,'Ustadz H. Salman Al-Farisi, M.Pd','salman.sarpras@yaabunayya.sch.id','kepala_sarpras','Sarpras & IT','0811-7890-001','https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80','Kepala Bagian Sarana & Prasarana SIT',true),
(6,'Ustadz M. Rasyid Al-Hafidz, S.Kom','admin@yaabunayya.sch.id','admin','Yayasan','0812-7000-9999','https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80','Administrator Sistem Yayasan',true),
(7,'Ustadzah Fatimah Azzahra, S.Pd.I','fatimah.tkit@yaabunayya.sch.id','pelapor_guru','TKIT Yaa Bunayya','0813-7766-5544','https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80','Guru Sentra Balok - TKIT',true),
(8,'Ustadz Hendra Kurniawan, S.Si','hendra.smpit@yaabunayya.sch.id','pelapor_guru','SMPIT Yaa Bunayya','0823-7555-4433','https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80','Guru IPA & Pembina Lab SMPIT',true);

-- ---- CATEGORIES ----
INSERT INTO "categories" ("id","name","code","icon","color","default_sla_hours","description") VALUES
(1,'AC & Pendingin Ruangan','ac_pendingin','AirVent','blue',12,'Kerusakan AC split, kipas angin, bau tidak sedap, AC bocor air / kurang dingin'),
(2,'Kelistrikan & Penerangan','kelistrikan','Zap','amber',8,'Lampu mati, stop kontak longgar, konsleting, MCB trip, genset'),
(3,'Sanitasi & Plumbing','sanitasi','Droplet','cyan',6,'Kran wudhu bocor, wastafel mampet, toilet macet, tandon air, pompa'),
(4,'IT, Jaringan & Multimedia','it_multimedia','Monitor','indigo',12,'WiFi putus, proyektor buram/mati, sound system masjid/aula, kabel LAN, PC'),
(5,'Meubelair & Perabot Kelas','meubelair','Armchair','emerald',48,'Meja/kursi siswa patah/goyang, papan tulis whiteboard rusak, lemari kelas'),
(6,'Bangunan, Atap & Plafon','bangunan','Building2','orange',72,'Plafon bocor saat hujan, engsel pintu/jendela rusak, ubin keramik lepas, cat dinding'),
(7,'Kebersihan & Lingkungan','kebersihan','Sparkles','teal',4,'Sampah menumpuk, pemangkasan dahan pohon rimbun, rumput lapangan, debu berat'),
(8,'Keamanan, K3 & APAR','keamanan','ShieldAlert','rose',24,'CCTV mati/blindspot, tabung APAR kadaluarsa, gerbang sekolah macet, kunci gembok');

-- ---- LOCATIONS ----
INSERT INTO "locations" ("id","name","unit","building","floor","description","is_active") VALUES
(1,'Ruang Kelas 4A Abu Bakar','SDIT','Gedung B (SDIT)','Lantai 2','Ruang kelas siswa ikhwan kelas 4A, kapasitas 28 siswa',true),
(2,'Ruang Kelas 1B Khadijah','SDIT','Gedung B (SDIT)','Lantai 1','Ruang kelas akhwat kelas 1B, dekat taman bermain',true),
(3,'Ruang Kelas TK B2 Ar-Rahman','TKIT','Gedung A (TKIT)','Lantai 1','Sentra main peran & motorik anak usia dini',true),
(4,'Lab Komputer & Multimedia','SMPIT','Gedung C (SMPIT)','Lantai 2','Laboratorium 32 PC, server lokal, proyektor interaktif',true),
(5,'Ruang Kelas 8A Ali Bin Abi Thalib','SMPIT','Gedung C (SMPIT)','Lantai 1','Ruang kelas siswa putra tingkat SMPIT',true),
(6,'Masjid Al-Bunayya - Tempat Wudhu Ikhwan','Masjid & Serbaguna','Masjid Al-Bunayya','Lantai Dasar','Area 16 kran wudhu putra dan 3 toilet',true),
(7,'Masjid Al-Bunayya - Ruang Sholat Utama','Masjid & Serbaguna','Masjid Al-Bunayya','Lantai 1','Ruang ibadah sholat dzuhur berjamaah & sholat dhuha',true),
(8,'Perpustakaan Baitul Hikmah','SDIT','Gedung B (SDIT)','Lantai 2','Ruang baca ber-AC, rak buku tematik, area karpet baca',true),
(9,'Kantin Sehat & Lapangan Olahraga','Fasilitas Umum / Asrama','Area Terbuka SIT','Lantai 1','Kantin prasmanan bergizi dan lapangan futsal/basket',true),
(10,'Asrama Santri Tahfidz - Kamar 03','Fasilitas Umum / Asrama','Gedung Asrama & Tahfidz','Lantai 2','Kamar santri program tahfidz quran mukim',true);

-- ---- ASSETS ----
INSERT INTO "assets" ("id","asset_code","name","category_id","location_id","brand_model","serial_number","condition","purchase_year","estimated_value","notes") VALUES
(1,'AST-AC-SD4A-01','AC Daikin Inverter 1.5 PK (Kelas 4A)',1,1,'Daikin FTKC35TVM4','DKN-2023-9948','rusak_ringan',2023,'5800000','Sering menetes air kondensasi saat mode dry'),
(2,'AST-PROJ-SMP01','Proyektor Epson EB-E01 Lab Komputer',4,4,'Epson 3300 Lumens XGA','EPS-982110-SMP','baik',2024,'6200000','Lampu proyektor masih jernih, jam pemakaian 420 jam'),
(3,'AST-SND-MSJ01','Sound System Mixer & Power Amplifier Masjid Al-Bunayya',4,7,'Yamaha MG16XU + Toa ZA-2240','YMH-88390-PLG','baik',2023,'14500000','Mixer utama azan, khutbah Jumat, dan kajian dhuha santri'),
(4,'AST-PMP-MSJ02','Pompa Air Shimizu Jet Pump & Tandon 2000L',3,6,'Shimizu PC-375 BIT','SMZ-2022-771','rusak_ringan',2022,'3400000','Otomatis radar tandon terkadang telat cut-off'),
(5,'AST-AC-PERPUS01','AC Panasonic 2 PK Ruang Perpustakaan',1,8,'Panasonic CS-YN18WKJ','PNS-2024-0012','baik',2024,'7100000','Kondisi sangat dingin, servis berkala terjadwal'),
(6,'AST-GEN-001','Genset Silent 30 KVA SIT Yaa Bunayya',2,9,'Perkins Silent Diesel 30kVA','PRK-PLG-2022-01','baik',2022,'95000000','Backup otomatis kelistrikan seluruh gedung sekolah saat PLN padam');

-- ---- SPAREPARTS ----
INSERT INTO "spareparts" ("id","code","name","category","stock_qty","unit","min_stock","unit_price","location_stored") VALUES
(1,'SP-LMP-18W','Lampu LED Philips 18 Watt Cool Daylight','Kelistrikan',24,'pcs',8,48000,'Rak Kelistrikan - Gudang Utama Sarpras'),
(2,'SP-KRN-12','Kran Air Onda Kuningan 1/2 Inch Model Engkol','Plumbing',15,'pcs',5,38500,'Kotak Sanitasi - Gudang Sarpras'),
(3,'SP-SKL-02','Saklar Ganda Broco Galleo Putih','Kelistrikan',12,'pcs',4,26000,'Rak Kelistrikan'),
(4,'SP-STP-03','Stop Kontak Dinding Panasonic 3 Lubang Outbow','Kelistrikan',8,'pcs',3,34000,'Rak Kelistrikan'),
(5,'SP-LAN-C6','Kabel LAN UTP Cat6 Belden Original','IT',85,'meter',30,6500,'Rak IT & Jaringan'),
(6,'SP-FRN-R32','Gas Freon Refrigerant R32 Tabung 3 Kg','AC',3,'tabung',2,215000,'Gudang AC & Workshop'),
(7,'SP-SEAL-01','Seal Tape Onda & Karet Gasket Pipa','Plumbing',28,'roll',10,5500,'Kotak Sanitasi'),
(8,'SP-ENG-SS','Engsel Pintu Stainless Steel Dekson 4 Inch','Perabot',6,'box',2,62000,'Rak Sipil & Meja'),
(9,'SP-BAT-MIC','Baterai AA Panasonic Alkaline (Mic Masjid)','IT',20,'pcs',8,12000,'Ruang Operator Masjid');

-- ---- TICKETS ----
INSERT INTO "tickets" ("id","ticket_number","title","description","category_id","location_id","asset_id","priority","status","reporter_id","reporter_name","reporter_role","reporter_phone","reporter_unit","assigned_technician_id","photo_url","completion_photo_url","action_taken","estimated_cost","actual_cost","due_date","completed_at","rating","feedback_comment","is_public_report","created_at","updated_at") VALUES
(1,'YB-2025-0101','AC Kelas 4A Bocor Meneteskan Air & Kurang Dingin','Bismillah, AC di Ruang Kelas 4A Abu Bakar meneteskan air ke lantai karpet depan papan tulis. Suasana kelas jadi lembab dan mengganggu konsentrasi belajar siswa. Mohon segera dicek pipa pembuangan dan filternya.',1,1,1,'tinggi','sedang_dikerjakan',1,'Ustadzah Sarah Nurhaliza, S.Pd','Wali Kelas 4A - SDIT','0812-7123-4501','SDIT Yaa Bunayya',2,'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop&q=80',NULL,'Pembersihan talang pembuangan air AC yang tersumbat lendir lumut dan pembersihan evaporator filter. Penambahan tekanan freon R32 sebanyak 0.4 kg.',150000,110000,now() + interval '12 hours',NULL,NULL,NULL,false,now() - interval '6 hours',now() - interval '1 hour'),
(2,'YB-2025-0102','Kran Air Tempat Wudhu Ikhwan No. 3 Bocor Deras','Kran wudhu ketiga sebelah kanan drat-nya patah/dol sehingga air terus mengucur deras terbuang sia-sia. Perlu penggantian kran baru sebelum pelaksanaan Sholat Dzuhur berjamaah santri SDIT & SMPIT.',3,6,4,'darurat','selesai',8,'Ustadz Hendra Kurniawan, S.Si','Guru SMPIT Yaa Bunayya','0823-7555-4433','SMPIT Yaa Bunayya',3,'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80','https://images.unsplash.com/photo-1585672840546-7c38b25712e5?w=800&auto=format&fit=crop&q=80','Kran lama yang pecah diganti dengan Kran Onda kuningan 1/2 inch baru. Sambungan pipa dilapisi seal tape ganda. Tes tekanan air normal dan tidak ada rembesan lagi.',50000,44000,now() - interval '2 hours',now() - interval '3 hours',5,'Alhamdulillah pengerjaan sangat cepat dan rapi. Air tidak lagi terbuang mubazir. Syukron jazakallahu khairan tim Sarpras!',false,now() - interval '24 hours',now() - interval '3 hours'),
(3,'YB-2025-0103','Proyektor Lab Komputer Tampilan Bergaris Hijau & Buram','Proyektor di Lab Komputer Gedung SMPIT menampilkan garis vertikal kehijauan dan gambar buram saat pembelajaran TIK & Robotik. Kabel VGA/HDMI sudah dicoba diganti namun kendala tetap sama.',4,4,2,'sedang','ditugaskan',8,'Ustadz Hendra Kurniawan, S.Si','Guru IPA & Pembina Lab','0823-7555-4433','SMPIT Yaa Bunayya',4,'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',NULL,'Akan dilakukan pembersihan optik prisma LCD dan reset kalibrasi color profile pada proyektor Epson.',75000,0,now() + interval '24 hours',NULL,NULL,NULL,false,now() - interval '14 hours',now() - interval '4 hours'),
(4,'YB-2025-0104','Plafon Kelas TK B2 Rembes Air Hujan Dekat Jendela','Assalamu''alaikum, sehabis hujan lebat di Palembang kemarin sore, plafon gypsum di sudut ruang kelas TK B2 terlihat basah rembes dan kecoklatan. Takut roboh atau mengenai anak-anak saat bermain.',6,3,NULL,'tinggi','menunggu_sparepart',7,'Ustadzah Fatimah Azzahra, S.Pd.I','Guru TKIT Yaa Bunayya','0813-7766-5544','TKIT Yaa Bunayya',3,'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80',NULL,'Pengecekan atap seng/genteng diatas kelas TK B2. Ditemukan talang seng bocor berkarat. Menunggu material lem waterproofing aquaproof dan seng plat baru dari toko bangunan.',250000,0,now() + interval '48 hours',NULL,NULL,NULL,false,now() - interval '36 hours',now() - interval '8 hours'),
(5,'YB-2025-0105','3 Meja Siswa Kelas 1B SDIT Goyang & Baut Kendor','Ada 3 meja kayu siswa kelas 1B Khadijah yang goyang dan baut penahan bawahnya kendur. Khawatir terjepit tangan anak kelas 1 saat menulis.',5,2,NULL,'rendah','menunggu_konfirmasi',1,'Ustadzah Sarah Nurhaliza, S.Pd','Wali Kelas SDIT','0812-7123-4501','SDIT Yaa Bunayya',NULL,'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80',NULL,NULL,40000,0,now() + interval '72 hours',NULL,NULL,NULL,false,now() - interval '2 hours',now() - interval '2 hours'),
(6,'YB-2025-0106','Lampu LED Koridor Perpustakaan Mati 2 Titik','Dua lampu LED tabung di selasar menuju Perpustakaan Baitul Hikmah mati. Area lorong menjadi agak redup saat sore hari menjelang kepulangan santri.',2,8,NULL,'sedang','selesai',1,'Ustadzah Sarah Nurhaliza, S.Pd','Guru SDIT','0812-7123-4501','SDIT Yaa Bunayya',2,'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80','https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=800&auto=format&fit=crop&q=80','Penggantian 2 buah lampu LED Philips 18W baru dan pembersihan fitting lampu dari sarang laba-laba.',96000,96000,now() - interval '48 hours',now() - interval '40 hours',5,'Terima kasih, lorong kembali terang benderang.',false,now() - interval '72 hours',now() - interval '40 hours'),
(7,'YB-2025-0107','Mic Wireless Masjid Al-Bunayya Kresek-kresek Saat Azan','Mic wireless utama masjid sering putus-putus dan terdengar bunyi kresek saat muadzin azan atau saat imam memimpin sholat. Mohon dicek penerima sinyal dan baterainya.',4,7,3,'tinggi','selesai',8,'Ustadz Hendra Kurniawan, S.Si','Guru SMPIT & DKM Masjid','0823-7555-4433','SMPIT Yaa Bunayya',4,'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80','https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80','Penggantian baterai alkaline mic 2x AA, tuning frekuensi UHF channel 680MHz agar tidak bentrok dengan sinyal radio luar, dan pembersihan kontak baterai.',35000,24000,now() - interval '10 hours',now() - interval '8 hours',5,'MasyaAllah suara adzan dan imam sudah jernih kembali tanpa noise.',false,now() - interval '20 hours',now() - interval '8 hours'),
(8,'YB-2025-0108','Laporan Cepat Wali Murid: Keran Wastafel Depan Kantin Macet','Wastafel cuci tangan di depan kantin sehat airnya tidak mengalir saat jam istirahat santri. Tampaknya putaran kran patah.',3,9,NULL,'sedang','ditugaskan',NULL,'Bunda Rini (Wali Murid TKIT)','Wali Murid / Tamu','0812-7334-9988','Fasilitas Umum / Asrama',3,'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80',NULL,'Sedang dijadwalkan perbaikan sore ini setelah jam istirahat kedua.',45000,0,now() + interval '18 hours',NULL,NULL,NULL,true,now() - interval '5 hours',now() - interval '2 hours');

-- ---- TICKET ACTIVITIES ----
INSERT INTO "ticket_activities" ("ticket_id","user_name","user_role","action_type","old_value","new_value","note","created_at") VALUES
(1,'Ustadzah Sarah Nurhaliza, S.Pd','Wali Kelas 4A','status_change',NULL,'menunggu_konfirmasi','Tiket dibuat: AC Kelas 4A bocor air ke karpet depan papan tulis.',now() - interval '6 hours'),
(1,'Ustadz H. Salman Al-Farisi, M.Pd','Kepala Sarpras','assigned','Belum Ditugaskan','Pak Ahmad Fauzi','Tiket dikonfirmasi dan ditugaskan ke Pak Ahmad Fauzi (Spesialis AC). Prioritas: Tinggi.',now() - interval '4 hours'),
(1,'Pak Ahmad Fauzi','Teknisi Sarpras','status_change','ditugaskan','sedang_dikerjakan','Peralatan servis dan tangga sudah dibawa ke lokasi. Sedang menyedot sumbatan lumut pipa pembuangan.',now() - interval '1 hour'),
(2,'Ustadz Hendra Kurniawan, S.Si','Guru SMPIT','status_change',NULL,'menunggu_konfirmasi','Tiket darurat dibuat: Kran tempat wudhu jebol, air terbuang deras.',now() - interval '24 hours'),
(2,'Pak Bambang Irawan','Teknisi Sarpras','status_change','menunggu_konfirmasi','sedang_dikerjakan','Valve utama dimatikan sementara, kran rusak sedang dilepas menggunakan kunci pipa.',now() - interval '22 hours'),
(2,'Pak Bambang Irawan','Teknisi Sarpras','status_change','sedang_dikerjakan','selesai','Pemasangan kran Onda kuningan 1/2 inch baru selesai. Air sudah dibuka kembali dan mengalir normal tanpa bocor.',now() - interval '3 hours'),
(2,'Ustadz Hendra Kurniawan, S.Si','Guru SMPIT','rating',NULL,'Bintang 5','Pelapor memberikan ulasan bintang 5: ''Alhamdulillah pengerjaan sangat cepat dan rapi. Syukron jazakallahu khairan tim Sarpras!''',now() - interval '3 hours'),
(4,'Ustadzah Fatimah Azzahra, S.Pd.I','Guru TKIT','status_change',NULL,'menunggu_konfirmasi','Tiket dibuat: Plafon rembes air hujan di kelas TK B2.',now() - interval '36 hours'),
(4,'Pak Bambang Irawan','Teknisi Sarpras','status_change','ditugaskan','menunggu_sparepart','Inspeksi atap selesai. Ditemukan talang seng yang keropos. Menunggu pengadaan plat seng dan waterproofing aquaproof dari logistik.',now() - interval '8 hours');

-- ---- SPAREPART USAGES ----
INSERT INTO "sparepart_usages" ("ticket_id","sparepart_id","quantity_used","unit_cost","total_cost","used_at","recorded_by") VALUES
(2,2,1,38500,38500,now() - interval '4 hours','Pak Bambang Irawan'),
(1,6,1,70000,70000,now() - interval '1 hour','Pak Ahmad Fauzi');

-- ---- PREVENTIVE SCHEDULES ----
INSERT INTO "preventive_schedules" ("id","title","frequency","location_id","category_id","assigned_technician_id","next_due_date","last_done_date","status","checklist_items","notes") VALUES
(1,'Servis Rutin Cuci Filter & Tekanan Freon AC Unit SDIT (24 Ruang)','triwulan',1,1,2,now() + interval '5 days',now() - interval '85 days','waktunya_inspeksi','[{"id":"c1","label":"Pencucian saringan/filter udara indoor","checked":true},{"id":"c2","label":"Pembersihan sirip evaporator dengan steam cleaner","checked":true},{"id":"c3","label":"Pengecekan arus listrik kompresor (Ampere meter)","checked":false},{"id":"c4","label":"Pengecekan tekanan freon R32 / R410A (130-150 psi)","checked":false},{"id":"c5","label":"Pembersihan unit outdoor kondensor dari debu","checked":false}]','Prioritaskan ruang kelas 1 s.d. 3 di Gedung B yang dihuni santri cilik'),
(2,'Pengurasan Bak & Pengecekan Otomatis Tandon Masjid Al-Bunayya','mingguan',6,3,3,now() + interval '2 days',now() - interval '5 days','menunggu_jadwal','[{"id":"s1","label":"Pengurasan endapan lumpur dasar tandon 2000L","checked":true},{"id":"s2","label":"Pembersihan saringan pipa inlet dari sumur bor","checked":true},{"id":"s3","label":"Pengecekan fungsi radar switch otomatis pompa","checked":true},{"id":"s4","label":"Pengecekan 16 kran wudhu ikhwan & 12 kran akhwat","checked":true}]','Lakukan setiap hari Kamis sore agar air segar untuk Sholat Jumat'),
(3,'Inspeksi Tabung APAR & Kelayakan Jalur Evakuasi Sekolah','semesteran',1,8,5,now() + interval '18 days',now() - interval '160 days','menunggu_jadwal','[{"id":"a1","label":"Cek jarum manometer tekanan tabung APAR (area hijau)","checked":false},{"id":"a2","label":"Kocok tabung powder agar bubuk tidak menggumpal","checked":false},{"id":"a3","label":"Cek segel pin pengaman dan selang corong nozzle","checked":false},{"id":"a4","label":"Pastikan petunjuk jalur evakuasi tidak tertutup lemari","checked":false}]','Total 14 tabung APAR tersebar di seluruh unit TKIT, SDIT, SMPIT dan Asrama'),
(4,'Pengecekan Sound System, Mic, & Kelistrikan Genset Siaga','bulanan',7,4,4,now() + interval '1 day',now() - interval '29 days','waktunya_inspeksi','[{"id":"m1","label":"Tes running genset 30 KVA selama 15 menit tanpa beban","checked":true},{"id":"m2","label":"Cek level bahan bakar solar dan aki starter genset","checked":true},{"id":"m3","label":"Cek kabel speaker column masjid ikhwan & akhwat","checked":false},{"id":"m4","label":"Cek kondisi baterai cadangan seluruh mic wireless","checked":false}]','Kesiapan genset menjelang musim hujan dan antisipasi pemadaman bergilir PLN');

-- ---- NOTIFICATIONS ----
INSERT INTO "notifications" ("user_id","title","message","link","type","is_read","created_at") VALUES
(2,'Tiket Baru Ditugaskan: AC Kelas 4A','Ustadz Salman menugaskan tiket AC Kelas 4A Abu Bakar (Prioritas Tinggi).','/tickets','ticket_assigned',false,now() - interval '4 hours'),
(5,'Tiket Darurat Selesai Dikerjakan','Pak Bambang telah menyelesaikan penggantian kran tempat wudhu Masjid Al-Bunayya.','/tickets','ticket_resolved',false,now() - interval '3 hours'),
(6,'Pemberitahuan Stok Suku Cadang','Stok Gas Freon R32 tersisa 3 tabung (mendekati batas minimum 2 tabung).','/spareparts','low_stock',false,now() - interval '12 hours'),
(2,'Jadwal Servis AC Triwulan SDIT','Jadwal pemeliharaan cuci filter AC SDIT jatuh tempo dalam 5 hari ke depan.','/preventive','maintenance_due',true,now() - interval '24 hours');
