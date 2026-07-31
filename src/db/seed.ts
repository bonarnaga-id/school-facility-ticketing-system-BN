import { db } from "./index";
import {
  users,
  categories,
  locations,
  assets,
  tickets,
  ticketActivities,
  spareparts,
  sparepartUsages,
  preventiveSchedules,
  notifications,
} from "./schema";

export async function seedDatabase() {
  console.log("Starting database seeding for SIT Yaa Bunayya Palembang...");

  // Check if users already exist
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    console.log("Database already seeded. Skipping.");
    return { message: "Database already seeded" };
  }

  // 1. Insert Users
  const insertedUsers = await db
    .insert(users)
    .values([
      {
        name: "Ustadzah Sarah Nurhaliza, S.Pd",
        email: "sarah.guru@yaabunayya.sch.id",
        role: "pelapor_guru",
        unitOrDepartment: "SDIT Yaa Bunayya",
        phone: "0812-7123-4501",
        title: "Wali Kelas 4A - SDIT",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Pak Ahmad Fauzi",
        email: "fauzi.teknisi@yaabunayya.sch.id",
        role: "teknisi_sarpras",
        unitOrDepartment: "Sarpras & IT",
        phone: "0813-6890-1122",
        title: "Koordinator Teknisi Listrik & Pendingin",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Pak Bambang Irawan",
        email: "bambang.sarpras@yaabunayya.sch.id",
        role: "teknisi_sarpras",
        unitOrDepartment: "Sarpras & IT",
        phone: "0852-6789-3344",
        title: "Teknisi Sipil, Meja/Kursi & Sanitasi",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Ustadz Ridwan Hakim, S.Kom",
        email: "ridwan.it@yaabunayya.sch.id",
        role: "teknisi_sarpras",
        unitOrDepartment: "Sarpras & IT",
        phone: "0821-8899-7711",
        title: "Staf IT & Multimedia Sekolah",
        avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Ustadz H. Salman Al-Farisi, M.Pd",
        email: "salman.sarpras@yaabunayya.sch.id",
        role: "kepala_sarpras",
        unitOrDepartment: "Sarpras & IT",
        phone: "0811-7890-001",
        title: "Kepala Bagian Sarana & Prasarana SIT",
        avatarUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Ustadz M. Rasyid Al-Hafidz, S.Kom",
        email: "admin@yaabunayya.sch.id",
        role: "admin",
        unitOrDepartment: "Yayasan",
        phone: "0812-7000-9999",
        title: "Administrator Sistem Yayasan",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Ustadzah Fatimah Azzahra, S.Pd.I",
        email: "fatimah.tkit@yaabunayya.sch.id",
        role: "pelapor_guru",
        unitOrDepartment: "TKIT Yaa Bunayya",
        phone: "0813-7766-5544",
        title: "Guru Sentra Balok - TKIT",
        avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
      {
        name: "Ustadz Hendra Kurniawan, S.Si",
        email: "hendra.smpit@yaabunayya.sch.id",
        role: "pelapor_guru",
        unitOrDepartment: "SMPIT Yaa Bunayya",
        phone: "0823-7555-4433",
        title: "Guru IPA & Pembina Lab SMPIT",
        avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      },
    ])
    .returning();

  const sarah = insertedUsers[0];
  const fauzi = insertedUsers[1];
  const bambang = insertedUsers[2];
  const ridwan = insertedUsers[3];
  const salman = insertedUsers[4];
  const admin = insertedUsers[5];
  const fatimah = insertedUsers[6];
  const hendra = insertedUsers[7];

  // 2. Insert Categories
  const insertedCategories = await db
    .insert(categories)
    .values([
      {
        name: "AC & Pendingin Ruangan",
        code: "ac_pendingin",
        icon: "AirVent",
        color: "blue",
        defaultSlaHours: 12,
        description: "Kerusakan AC split, kipas angin, bau tidak sedap, AC bocor air / kurang dingin",
      },
      {
        name: "Kelistrikan & Penerangan",
        code: "kelistrikan",
        icon: "Zap",
        color: "amber",
        defaultSlaHours: 8,
        description: "Lampu mati, stop kontak longgar, konsleting, MCB trip, genset",
      },
      {
        name: "Sanitasi & Plumbing",
        code: "sanitasi",
        icon: "Droplet",
        color: "cyan",
        defaultSlaHours: 6,
        description: "Kran wudhu bocor, wastafel mampet, toilet macet, tandon air, pompa",
      },
      {
        name: "IT, Jaringan & Multimedia",
        code: "it_multimedia",
        icon: "Monitor",
        color: "indigo",
        defaultSlaHours: 12,
        description: "WiFi putus, proyektor buram/mati, sound system masjid/aula, kabel LAN, PC",
      },
      {
        name: "Meubelair & Perabot Kelas",
        code: "meubelair",
        icon: "Armchair",
        color: "emerald",
        defaultSlaHours: 48,
        description: "Meja/kursi siswa patah/goyang, papan tulis whiteboard rusak, lemari kelas",
      },
      {
        name: "Bangunan, Atap & Plafon",
        code: "bangunan",
        icon: "Building2",
        color: "orange",
        defaultSlaHours: 72,
        description: "Plafon bocor saat hujan, engsel pintu/jendela rusak, ubin keramik lepas, cat dinding",
      },
      {
        name: "Kebersihan & Lingkungan",
        code: "kebersihan",
        icon: "Sparkles",
        color: "teal",
        defaultSlaHours: 4,
        description: "Sampah menumpuk, pemangkasan dahan pohon rimbun, rumput lapangan, debu berat",
      },
      {
        name: "Keamanan, K3 & APAR",
        code: "keamanan",
        icon: "ShieldAlert",
        color: "rose",
        defaultSlaHours: 24,
        description: "CCTV mati/blindspot, tabung APAR kadaluarsa, gerbang sekolah macet, kunci gembok",
      },
    ])
    .returning();

  const catAC = insertedCategories[0];
  const catListrik = insertedCategories[1];
  const catSanitasi = insertedCategories[2];
  const catIT = insertedCategories[3];
  const catMeubelair = insertedCategories[4];
  const catBangunan = insertedCategories[5];
  const catKebersihan = insertedCategories[6];
  const catKeamanan = insertedCategories[7];

  // 3. Insert Locations
  const insertedLocations = await db
    .insert(locations)
    .values([
      {
        name: "Ruang Kelas 4A Abu Bakar",
        unit: "SDIT",
        building: "Gedung B (SDIT)",
        floor: "Lantai 2",
        description: "Ruang kelas siswa ikhwan kelas 4A, kapasitas 28 siswa",
        isActive: true,
      },
      {
        name: "Ruang Kelas 1B Khadijah",
        unit: "SDIT",
        building: "Gedung B (SDIT)",
        floor: "Lantai 1",
        description: "Ruang kelas akhwat kelas 1B, dekat taman bermain",
        isActive: true,
      },
      {
        name: "Ruang Kelas TK B2 Ar-Rahman",
        unit: "TKIT",
        building: "Gedung A (TKIT)",
        floor: "Lantai 1",
        description: "Sentra main peran & motorik anak usia dini",
        isActive: true,
      },
      {
        name: "Lab Komputer & Multimedia",
        unit: "SMPIT",
        building: "Gedung C (SMPIT)",
        floor: "Lantai 2",
        description: "Laboratorium 32 PC, server lokal, proyektor interaktif",
        isActive: true,
      },
      {
        name: "Ruang Kelas 8A Ali Bin Abi Thalib",
        unit: "SMPIT",
        building: "Gedung C (SMPIT)",
        floor: "Lantai 1",
        description: "Ruang kelas siswa putra tingkat SMPIT",
        isActive: true,
      },
      {
        name: "Masjid Al-Bunayya - Tempat Wudhu Ikhwan",
        unit: "Masjid & Serbaguna",
        building: "Masjid Al-Bunayya",
        floor: "Lantai Dasar",
        description: "Area 16 kran wudhu putra dan 3 toilet",
        isActive: true,
      },
      {
        name: "Masjid Al-Bunayya - Ruang Sholat Utama",
        unit: "Masjid & Serbaguna",
        building: "Masjid Al-Bunayya",
        floor: "Lantai 1",
        description: "Ruang ibadah sholat dzuhur berjamaah & sholat dhuha",
        isActive: true,
      },
      {
        name: "Perpustakaan Baitul Hikmah",
        unit: "SDIT",
        building: "Gedung B (SDIT)",
        floor: "Lantai 2",
        description: "Ruang baca ber-AC, rak buku tematik, area karpet baca",
        isActive: true,
      },
      {
        name: "Kantin Sehat & Lapangan Olahraga",
        unit: "Fasilitas Umum / Asrama",
        building: "Area Terbuka SIT",
        floor: "Lantai 1",
        description: "Kantin prasmanan bergizi dan lapangan futsal/basket",
        isActive: true,
      },
      {
        name: "Asrama Santri Tahfidz - Kamar 03",
        unit: "Fasilitas Umum / Asrama",
        building: "Gedung Asrama & Tahfidz",
        floor: "Lantai 2",
        description: "Kamar santri program tahfidz quran mukim",
        isActive: true,
      },
    ])
    .returning();

  const locSD4A = insertedLocations[0];
  const locSD1B = insertedLocations[1];
  const locTKB2 = insertedLocations[2];
  const locSMPLab = insertedLocations[3];
  const locSMP8A = insertedLocations[4];
  const locWudhu = insertedLocations[5];
  const locMasjid = insertedLocations[6];
  const locPerpus = insertedLocations[7];
  const locKantin = insertedLocations[8];
  const locAsrama = insertedLocations[9];

  // 4. Insert Assets
  const insertedAssets = await db
    .insert(assets)
    .values([
      {
        assetCode: "AST-AC-SD4A-01",
        name: "AC Daikin Inverter 1.5 PK (Kelas 4A)",
        categoryId: catAC.id,
        locationId: locSD4A.id,
        brandModel: "Daikin FTKC35TVM4",
        serialNumber: "DKN-2023-9948",
        condition: "rusak_ringan",
        purchaseYear: 2023,
        estimatedValue: "5800000",
        notes: "Sering menetes air kondensasi saat mode dry",
      },
      {
        assetCode: "AST-PROJ-SMP01",
        name: "Proyektor Epson EB-E01 Lab Komputer",
        categoryId: catIT.id,
        locationId: locSMPLab.id,
        brandModel: "Epson 3300 Lumens XGA",
        serialNumber: "EPS-982110-SMP",
        condition: "baik",
        purchaseYear: 2024,
        estimatedValue: "6200000",
        notes: "Lampu proyektor masih jernih, jam pemakaian 420 jam",
      },
      {
        assetCode: "AST-SND-MSJ01",
        name: "Sound System Mixer & Power Amplifier Masjid Al-Bunayya",
        categoryId: catIT.id,
        locationId: locMasjid.id,
        brandModel: "Yamaha MG16XU + Toa ZA-2240",
        serialNumber: "YMH-88390-PLG",
        condition: "baik",
        purchaseYear: 2023,
        estimatedValue: "14500000",
        notes: "Mixer utama azan, khutbah Jumat, dan kajian dhuha santri",
      },
      {
        assetCode: "AST-PMP-MSJ02",
        name: "Pompa Air Shimizu Jet Pump & Tandon 2000L",
        categoryId: catSanitasi.id,
        locationId: locWudhu.id,
        brandModel: "Shimizu PC-375 BIT",
        serialNumber: "SMZ-2022-771",
        condition: "rusak_ringan",
        purchaseYear: 2022,
        estimatedValue: "3400000",
        notes: "Otomatis radar tandon terkadang telat cut-off",
      },
      {
        assetCode: "AST-AC-PERPUS01",
        name: "AC Panasonic 2 PK Ruang Perpustakaan",
        categoryId: catAC.id,
        locationId: locPerpus.id,
        brandModel: "Panasonic CS-YN18WKJ",
        serialNumber: "PNS-2024-0012",
        condition: "baik",
        purchaseYear: 2024,
        estimatedValue: "7100000",
        notes: "Kondisi sangat dingin, servis berkala terjadwal",
      },
      {
        assetCode: "AST-GEN-001",
        name: "Genset Silent 30 KVA SIT Yaa Bunayya",
        categoryId: catListrik.id,
        locationId: locKantin.id,
        brandModel: "Perkins Silent Diesel 30kVA",
        serialNumber: "PRK-PLG-2022-01",
        condition: "baik",
        purchaseYear: 2022,
        estimatedValue: "95000000",
        notes: "Backup otomatis kelistrikan seluruh gedung sekolah saat PLN padam",
      },
    ])
    .returning();

  const assetAC4A = insertedAssets[0];
  const assetProjLab = insertedAssets[1];
  const assetSoundMasjid = insertedAssets[2];
  const assetPompa = insertedAssets[3];

  // 5. Insert Spareparts
  const insertedSpareparts = await db
    .insert(spareparts)
    .values([
      {
        code: "SP-LMP-18W",
        name: "Lampu LED Philips 18 Watt Cool Daylight",
        category: "Kelistrikan",
        stockQty: 24,
        unit: "pcs",
        minStock: 8,
        unitPrice: "48000",
        locationStored: "Rak Kelistrikan - Gudang Utama Sarpras",
      },
      {
        code: "SP-KRN-12",
        name: "Kran Air Onda Kuningan 1/2 Inch Model Engkol",
        category: "Plumbing",
        stockQty: 15,
        unit: "pcs",
        minStock: 5,
        unitPrice: "38500",
        locationStored: "Kotak Sanitasi - Gudang Sarpras",
      },
      {
        code: "SP-SKL-02",
        name: "Saklar Ganda Broco Galleo Putih",
        category: "Kelistrikan",
        stockQty: 12,
        unit: "pcs",
        minStock: 4,
        unitPrice: "26000",
        locationStored: "Rak Kelistrikan",
      },
      {
        code: "SP-STP-03",
        name: "Stop Kontak Dinding Panasonic 3 Lubang Outbow",
        category: "Kelistrikan",
        stockQty: 8,
        unit: "pcs",
        minStock: 3,
        unitPrice: "34000",
        locationStored: "Rak Kelistrikan",
      },
      {
        code: "SP-LAN-C6",
        name: "Kabel LAN UTP Cat6 Belden Original",
        category: "IT",
        stockQty: 85,
        unit: "meter",
        minStock: 30,
        unitPrice: "6500",
        locationStored: "Rak IT & Jaringan",
      },
      {
        code: "SP-FRN-R32",
        name: "Gas Freon Refrigerant R32 Tabung 3 Kg",
        category: "AC",
        stockQty: 3,
        unit: "tabung",
        minStock: 2,
        unitPrice: "215000",
        locationStored: "Gudang AC & Workshop",
      },
      {
        code: "SP-SEAL-01",
        name: "Seal Tape Onda & Karet Gasket Pipa",
        category: "Plumbing",
        stockQty: 28,
        unit: "roll",
        minStock: 10,
        unitPrice: "5500",
        locationStored: "Kotak Sanitasi",
      },
      {
        code: "SP-ENG-SS",
        name: "Engsel Pintu Stainless Steel Dekson 4 Inch",
        category: "Perabot",
        stockQty: 6,
        unit: "box",
        minStock: 2,
        unitPrice: "62000",
        locationStored: "Rak Sipil & Meja",
      },
      {
        code: "SP-BAT-MIC",
        name: "Baterai AA Panasonic Alkaline (Mic Masjid)",
        category: "IT",
        stockQty: 20,
        unit: "pcs",
        minStock: 8,
        unitPrice: "12000",
        locationStored: "Ruang Operator Masjid",
      },
    ])
    .returning();

  const spLampu = insertedSpareparts[0];
  const spKran = insertedSpareparts[1];
  const spFreon = insertedSpareparts[5];

  // 6. Insert Tickets
  const insertedTickets = await db
    .insert(tickets)
    .values([
      {
        ticketNumber: "YB-2025-0101",
        title: "AC Kelas 4A Bocor Meneteskan Air & Kurang Dingin",
        description: "Bismillah, AC di Ruang Kelas 4A Abu Bakar meneteskan air ke lantai karpet depan papan tulis. Suasana kelas jadi lembab dan mengganggu konsentrasi belajar siswa. Mohon segera dicek pipa pembuangan dan filternya.",
        categoryId: catAC.id,
        locationId: locSD4A.id,
        assetId: assetAC4A.id,
        priority: "tinggi",
        status: "sedang_dikerjakan",
        reporterId: sarah.id,
        reporterName: sarah.name,
        reporterRole: "Wali Kelas 4A - SDIT",
        reporterPhone: sarah.phone,
        reporterUnit: "SDIT Yaa Bunayya",
        assignedTechnicianId: fauzi.id,
        photoUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Pembersihan talang pembuangan air AC yang tersumbat lendir lumut dan pembersihan evaporator filter. Penambahan tekanan freon R32 sebanyak 0.4 kg.",
        estimatedCost: "150000",
        actualCost: "110000",
        dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000),
        isPublicReport: false,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0102",
        title: "Kran Air Tempat Wudhu Ikhwan No. 3 Bocor Deras",
        description: "Kran wudhu ketiga sebelah kanan drat-nya patah/dol sehingga air terus mengucur deras terbuang sia-sia. Perlu penggantian kran baru sebelum pelaksanaan Sholat Dzuhur berjamaah santri SDIT & SMPIT.",
        categoryId: catSanitasi.id,
        locationId: locWudhu.id,
        assetId: assetPompa.id,
        priority: "darurat",
        status: "selesai",
        reporterId: hendra.id,
        reporterName: hendra.name,
        reporterRole: "Guru SMPIT Yaa Bunayya",
        reporterPhone: hendra.phone,
        reporterUnit: "SMPIT Yaa Bunayya",
        assignedTechnicianId: bambang.id,
        photoUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80",
        completionPhotoUrl: "https://images.unsplash.com/photo-1585672840546-7c38b25712e5?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Kran lama yang pecah diganti dengan Kran Onda kuningan 1/2 inch baru. Sambungan pipa dilapisi seal tape ganda. Tes tekanan air normal dan tidak ada rembesan lagi.",
        estimatedCost: "50000",
        actualCost: "44000",
        dueDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
        rating: 5,
        feedbackComment: "Alhamdulillah pengerjaan sangat cepat dan rapi. Air tidak lagi terbuang mubazir. Syukron jazakallahu khairan tim Sarpras!",
        isPublicReport: false,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0103",
        title: "Proyektor Lab Komputer Tampilan Bergaris Hijau & Buram",
        description: "Proyektor di Lab Komputer Gedung SMPIT menampilkan garis vertikal kehijauan dan gambar buram saat pembelajaran TIK & Robotik. Kabel VGA/HDMI sudah dicoba diganti namun kendala tetap sama.",
        categoryId: catIT.id,
        locationId: locSMPLab.id,
        assetId: assetProjLab.id,
        priority: "sedang",
        status: "ditugaskan",
        reporterId: hendra.id,
        reporterName: hendra.name,
        reporterRole: "Guru IPA & Pembina Lab",
        reporterPhone: hendra.phone,
        reporterUnit: "SMPIT Yaa Bunayya",
        assignedTechnicianId: ridwan.id,
        photoUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Akan dilakukan pembersihan optik prisma LCD dan reset kalibrasi color profile pada proyektor Epson.",
        estimatedCost: "75000",
        actualCost: "0",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        isPublicReport: false,
        createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0104",
        title: "Plafon Kelas TK B2 Rembes Air Hujan Dekat Jendela",
        description: "Assalamu'alaikum, sehabis hujan lebat di Palembang kemarin sore, plafon gypsum di sudut ruang kelas TK B2 terlihat basah rembes dan kecoklatan. Takut roboh atau mengenai anak-anak saat bermain.",
        categoryId: catBangunan.id,
        locationId: locTKB2.id,
        assetId: null,
        priority: "tinggi",
        status: "menunggu_sparepart",
        reporterId: fatimah.id,
        reporterName: fatimah.name,
        reporterRole: "Guru TKIT Yaa Bunayya",
        reporterPhone: fatimah.phone,
        reporterUnit: "TKIT Yaa Bunayya",
        assignedTechnicianId: bambang.id,
        photoUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Pengecekan atap seng/genteng diatas kelas TK B2. Ditemukan talang seng bocor berkarat. Menunggu material lem waterproofing aquaproof dan seng plat baru dari toko bangunan.",
        estimatedCost: "250000",
        actualCost: "0",
        dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
        isPublicReport: false,
        createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0105",
        title: "3 Meja Siswa Kelas 1B SDIT Goyang & Baut Kendor",
        description: "Ada 3 meja kayu siswa kelas 1B Khadijah yang goyang dan baut penahan bawahnya kendur. Khawatir terjepit tangan anak kelas 1 saat menulis.",
        categoryId: catMeubelair.id,
        locationId: locSD1B.id,
        assetId: null,
        priority: "rendah",
        status: "menunggu_konfirmasi",
        reporterId: sarah.id,
        reporterName: sarah.name,
        reporterRole: "Wali Kelas SDIT",
        reporterPhone: sarah.phone,
        reporterUnit: "SDIT Yaa Bunayya",
        assignedTechnicianId: null,
        photoUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80",
        actionTaken: null,
        estimatedCost: "40000",
        actualCost: "0",
        dueDate: new Date(Date.now() + 72 * 60 * 60 * 1000),
        isPublicReport: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0106",
        title: "Lampu LED Koridor Perpustakaan Mati 2 Titik",
        description: "Dua lampu LED tabung di selasar menuju Perpustakaan Baitul Hikmah mati. Area lorong menjadi agak redup saat sore hari menjelang kepulangan santri.",
        categoryId: catListrik.id,
        locationId: locPerpus.id,
        assetId: null,
        priority: "sedang",
        status: "selesai",
        reporterId: sarah.id,
        reporterName: sarah.name,
        reporterRole: "Guru SDIT",
        reporterPhone: sarah.phone,
        reporterUnit: "SDIT Yaa Bunayya",
        assignedTechnicianId: fauzi.id,
        photoUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80",
        completionPhotoUrl: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Penggantian 2 buah lampu LED Philips 18W baru dan pembersihan fitting lampu dari sarang laba-laba.",
        estimatedCost: "96000",
        actualCost: "96000",
        dueDate: new Date(Date.now() - 48 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 40 * 60 * 60 * 1000),
        rating: 5,
        feedbackComment: "Terima kasih, lorong kembali terang benderang.",
        isPublicReport: false,
        createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 40 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0107",
        title: "Mic Wireless Masjid Al-Bunayya Kresek-kresek Saat Azan",
        description: "Mic wireless utama masjid sering putus-putus dan terdengar bunyi kresek saat muadzin azan atau saat imam memimpin sholat. Mohon dicek penerima sinyal dan baterainya.",
        categoryId: catIT.id,
        locationId: locMasjid.id,
        assetId: assetSoundMasjid.id,
        priority: "tinggi",
        status: "selesai",
        reporterId: hendra.id,
        reporterName: hendra.name,
        reporterRole: "Guru SMPIT & DKM Masjid",
        reporterPhone: hendra.phone,
        reporterUnit: "SMPIT Yaa Bunayya",
        assignedTechnicianId: ridwan.id,
        photoUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80",
        completionPhotoUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Penggantian baterai alkaline mic 2x AA, tuning frekuensi UHF channel 680MHz agar tidak bentrok dengan sinyal radio luar, dan pembersihan kontak baterai.",
        estimatedCost: "35000",
        actualCost: "24000",
        dueDate: new Date(Date.now() - 10 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
        rating: 5,
        feedbackComment: "MasyaAllah suara adzan dan imam sudah jernih kembali tanpa noise.",
        isPublicReport: false,
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      },
      {
        ticketNumber: "YB-2025-0108",
        title: "Laporan Cepat Wali Murid: Keran Wastafel Depan Kantin Macet",
        description: "Wastafel cuci tangan di depan kantin sehat airnya tidak mengalir saat jam istirahat santri. Tampaknya putaran kran patah.",
        categoryId: catSanitasi.id,
        locationId: locKantin.id,
        assetId: null,
        priority: "sedang",
        status: "ditugaskan",
        reporterId: null,
        reporterName: "Bunda Rini (Wali Murid TKIT)",
        reporterRole: "Wali Murid / Tamu",
        reporterPhone: "0812-7334-9988",
        reporterUnit: "Fasilitas Umum / Asrama",
        assignedTechnicianId: bambang.id,
        photoUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80",
        actionTaken: "Sedang dijadwalkan perbaikan sore ini setelah jam istirahat kedua.",
        estimatedCost: "45000",
        actualCost: "0",
        dueDate: new Date(Date.now() + 18 * 60 * 60 * 1000),
        isPublicReport: true,
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    ])
    .returning();

  const ticket1 = insertedTickets[0];
  const ticket2 = insertedTickets[1];
  const ticket3 = insertedTickets[2];
  const ticket4 = insertedTickets[3];
  const ticket5 = insertedTickets[4];

  // 7. Insert Ticket Activities
  await db.insert(ticketActivities).values([
    {
      ticketId: ticket1.id,
      userName: "Ustadzah Sarah Nurhaliza, S.Pd",
      userRole: "Wali Kelas 4A",
      actionType: "status_change",
      oldValue: null,
      newValue: "menunggu_konfirmasi",
      note: "Tiket dibuat: AC Kelas 4A bocor air ke karpet depan papan tulis.",
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
    {
      ticketId: ticket1.id,
      userName: "Ustadz H. Salman Al-Farisi, M.Pd",
      userRole: "Kepala Sarpras",
      actionType: "assigned",
      oldValue: "Belum Ditugaskan",
      newValue: "Pak Ahmad Fauzi",
      note: "Tiket dikonfirmasi dan ditugaskan ke Pak Ahmad Fauzi (Spesialis AC). Prioritas: Tinggi.",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
    {
      ticketId: ticket1.id,
      userName: "Pak Ahmad Fauzi",
      userRole: "Teknisi Sarpras",
      actionType: "status_change",
      oldValue: "ditugaskan",
      newValue: "sedang_dikerjakan",
      note: "Peralatan servis dan tangga sudah dibawa ke lokasi. Sedang menyedot sumbatan lumut pipa pembuangan.",
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },

    // Activities for Ticket 2 (Selesai)
    {
      ticketId: ticket2.id,
      userName: "Ustadz Hendra Kurniawan, S.Si",
      userRole: "Guru SMPIT",
      actionType: "status_change",
      oldValue: null,
      newValue: "menunggu_konfirmasi",
      note: "Tiket darurat dibuat: Kran tempat wudhu jebol, air terbuang deras.",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      ticketId: ticket2.id,
      userName: "Pak Bambang Irawan",
      userRole: "Teknisi Sarpras",
      actionType: "status_change",
      oldValue: "menunggu_konfirmasi",
      newValue: "sedang_dikerjakan",
      note: "Valve utama dimatikan sementara, kran rusak sedang dilepas menggunakan kunci pipa.",
      createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
    },
    {
      ticketId: ticket2.id,
      userName: "Pak Bambang Irawan",
      userRole: "Teknisi Sarpras",
      actionType: "status_change",
      oldValue: "sedang_dikerjakan",
      newValue: "selesai",
      note: "Pemasangan kran Onda kuningan 1/2 inch baru selesai. Air sudah dibuka kembali dan mengalir normal tanpa bocor.",
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
      ticketId: ticket2.id,
      userName: "Ustadz Hendra Kurniawan, S.Si",
      userRole: "Guru SMPIT",
      actionType: "rating",
      oldValue: null,
      newValue: "Bintang 5",
      note: "Pelapor memberikan ulasan bintang 5: 'Alhamdulillah pengerjaan sangat cepat dan rapi. Syukron jazakallahu khairan tim Sarpras!'",
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },

    // Activities for Ticket 4 (Menunggu Sparepart)
    {
      ticketId: ticket4.id,
      userName: "Ustadzah Fatimah Azzahra, S.Pd.I",
      userRole: "Guru TKIT",
      actionType: "status_change",
      oldValue: null,
      newValue: "menunggu_konfirmasi",
      note: "Tiket dibuat: Plafon rembes air hujan di kelas TK B2.",
      createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
    },
    {
      ticketId: ticket4.id,
      userName: "Pak Bambang Irawan",
      userRole: "Teknisi Sarpras",
      actionType: "status_change",
      oldValue: "ditugaskan",
      newValue: "menunggu_sparepart",
      note: "Inspeksi atap selesai. Ditemukan talang seng yang keropos. Menunggu pengadaan plat seng dan waterproofing aquaproof dari logistik.",
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    },
  ]);

  // 8. Insert Sparepart Usages
  await db.insert(sparepartUsages).values([
    {
      ticketId: ticket2.id,
      sparepartId: spKran.id,
      quantityUsed: 1,
      unitCost: "38500",
      totalCost: "38500",
      usedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      recordedBy: "Pak Bambang Irawan",
    },
    {
      ticketId: ticket1.id,
      sparepartId: spFreon.id,
      quantityUsed: 1,
      unitCost: "70000",
      totalCost: "70000",
      usedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      recordedBy: "Pak Ahmad Fauzi",
    },
  ]);

  // 9. Insert Preventive Maintenance Schedules
  await db.insert(preventiveSchedules).values([
    {
      title: "Servis Rutin Cuci Filter & Tekanan Freon AC Unit SDIT (24 Ruang)",
      frequency: "triwulan",
      locationId: locSD4A.id,
      categoryId: catAC.id,
      assignedTechnicianId: fauzi.id,
      nextDueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      lastDoneDate: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000),
      status: "waktunya_inspeksi",
      checklistItems: JSON.stringify([
        { id: "c1", label: "Pencucian saringan/filter udara indoor", checked: true },
        { id: "c2", label: "Pembersihan sirip evaporator dengan steam cleaner", checked: true },
        { id: "c3", label: "Pengecekan arus listrik kompresor (Ampere meter)", checked: false },
        { id: "c4", label: "Pengecekan tekanan freon R32 / R410A (130-150 psi)", checked: false },
        { id: "c5", label: "Pembersihan unit outdoor kondensor dari debu", checked: false },
      ]),
      notes: "Prioritaskan ruang kelas 1 s.d. 3 di Gedung B yang dihuni santri cilik",
    },
    {
      title: "Pengurasan Bak & Pengecekan Otomatis Tandon Masjid Al-Bunayya",
      frequency: "mingguan",
      locationId: locWudhu.id,
      categoryId: catSanitasi.id,
      assignedTechnicianId: bambang.id,
      nextDueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      lastDoneDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      status: "menunggu_jadwal",
      checklistItems: JSON.stringify([
        { id: "s1", label: "Pengurasan endapan lumpur dasar tandon 2000L", checked: true },
        { id: "s2", label: "Pembersihan saringan pipa inlet dari sumur bor", checked: true },
        { id: "s3", label: "Pengecekan fungsi radar switch otomatis pompa", checked: true },
        { id: "s4", label: "Pengecekan 16 kran wudhu ikhwan & 12 kran akhwat", checked: true },
      ]),
      notes: "Lakukan setiap hari Kamis sore agar air segar untuk Sholat Jumat",
    },
    {
      title: "Inspeksi Tabung APAR & Kelayakan Jalur Evakuasi Sekolah",
      frequency: "semesteran",
      locationId: locSD4A.id,
      categoryId: catKeamanan.id,
      assignedTechnicianId: salman.id,
      nextDueDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      lastDoneDate: new Date(Date.now() - 160 * 24 * 60 * 60 * 1000),
      status: "menunggu_jadwal",
      checklistItems: JSON.stringify([
        { id: "a1", label: "Cek jarum manometer tekanan tabung APAR (area hijau)", checked: false },
        { id: "a2", label: "Kocok tabung powder agar bubuk tidak menggumpal", checked: false },
        { id: "a3", label: "Cek segel pin pengaman dan selang corong nozzle", checked: false },
        { id: "a4", label: "Pastikan petunjuk jalur evakuasi tidak tertutup lemari", checked: false },
      ]),
      notes: "Total 14 tabung APAR tersebar di seluruh unit TKIT, SDIT, SMPIT dan Asrama",
    },
    {
      title: "Pengecekan Sound System, Mic, & Kelistrikan Genset Siaga",
      frequency: "bulanan",
      locationId: locMasjid.id,
      categoryId: catIT.id,
      assignedTechnicianId: ridwan.id,
      nextDueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      lastDoneDate: new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
      status: "waktunya_inspeksi",
      checklistItems: JSON.stringify([
        { id: "m1", label: "Tes running genset 30 KVA selama 15 menit tanpa beban", checked: true },
        { id: "m2", label: "Cek level bahan bakar solar dan aki starter genset", checked: true },
        { id: "m3", label: "Cek kabel speaker column masjid ikhwan & akhwat", checked: false },
        { id: "m4", label: "Cek kondisi baterai cadangan seluruh mic wireless", checked: false },
      ]),
      notes: "Kesiapan genset menjelang musim hujan dan antisipasi pemadaman bergilir PLN",
    },
  ]);

  // 10. Insert Notifications
  await db.insert(notifications).values([
    {
      userId: fauzi.id,
      title: "Tiket Baru Ditugaskan: AC Kelas 4A",
      message: "Ustadz Salman menugaskan tiket AC Kelas 4A Abu Bakar (Prioritas Tinggi).",
      link: "/tickets",
      type: "ticket_assigned",
      isRead: false,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
    {
      userId: salman.id,
      title: "Tiket Darurat Selesai Dikerjakan",
      message: "Pak Bambang telah menyelesaikan penggantian kran tempat wudhu Masjid Al-Bunayya.",
      link: "/tickets",
      type: "ticket_resolved",
      isRead: false,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
      userId: admin.id,
      title: "Pemberitahuan Stok Suku Cadang",
      message: "Stok Gas Freon R32 tersisa 3 tabung (mendekati batas minimum 2 tabung).",
      link: "/spareparts",
      type: "low_stock",
      isRead: false,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    {
      userId: fauzi.id,
      title: "Jadwal Servis AC Triwulan SDIT",
      message: "Jadwal pemeliharaan cuci filter AC SDIT jatuh tempo dalam 5 hari ke depan.",
      link: "/preventive",
      type: "maintenance_due",
      isRead: true,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  ]);

  console.log("Database seeded successfully!");
  return { success: true };
}
