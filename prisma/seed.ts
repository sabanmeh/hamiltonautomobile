import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({});

async function main() {
  console.log("Seeding database...");

  // ============================================================
  // ROLES & PERMISSIONS
  // ============================================================
  const modules = [
    "vehicles",
    "crm",
    "calendar",
    "documents",
    "staff",
    "reports",
    "finances",
    "settings",
    "emails",
  ];
  const actions = ["view", "create", "edit", "delete", "export", "manage"];

  const superAdminRole = await prisma.role.upsert({
    where: { slug: "super-admin" },
    update: {},
    create: {
      name: "Super Admin",
      slug: "super-admin",
      isSystem: true,
    },
  });

  // Give Super Admin all permissions
  for (const module of modules) {
    for (const action of actions) {
      await prisma.permission.upsert({
        where: {
          roleId_module_action: {
            roleId: superAdminRole.id,
            module,
            action,
          },
        },
        update: {},
        create: {
          roleId: superAdminRole.id,
          module,
          action,
        },
      });
    }
  }

  const managerRole = await prisma.role.upsert({
    where: { slug: "manager" },
    update: {},
    create: {
      name: "Manager",
      slug: "manager",
      isSystem: true,
    },
  });

  // Manager: all permissions except settings.manage and staff.manage
  for (const module of modules) {
    for (const action of actions) {
      if (module === "settings" && action === "manage") continue;
      if (module === "staff" && action === "manage") continue;
      await prisma.permission.upsert({
        where: {
          roleId_module_action: {
            roleId: managerRole.id,
            module,
            action,
          },
        },
        update: {},
        create: {
          roleId: managerRole.id,
          module,
          action,
        },
      });
    }
  }

  const advisorRole = await prisma.role.upsert({
    where: { slug: "conseiller" },
    update: {},
    create: {
      name: "Conseiller de vente",
      slug: "conseiller",
      isSystem: true,
    },
  });

  // Advisor: limited permissions
  const advisorPermissions = [
    { module: "vehicles", actions: ["view"] },
    { module: "crm", actions: ["view", "create", "edit"] },
    { module: "calendar", actions: ["view", "create", "edit", "delete"] },
    { module: "documents", actions: ["view", "create"] },
    { module: "reports", actions: ["view"] },
    { module: "emails", actions: ["view", "create"] },
  ];

  for (const perm of advisorPermissions) {
    for (const action of perm.actions) {
      await prisma.permission.upsert({
        where: {
          roleId_module_action: {
            roleId: advisorRole.id,
            module: perm.module,
            action,
          },
        },
        update: {},
        create: {
          roleId: advisorRole.id,
          module: perm.module,
          action,
        },
      });
    }
  }

  // ============================================================
  // DEFAULT ADMIN USER
  // ============================================================
  const passwordHash = await bcrypt.hash("admin123", 12);

  await prisma.user.upsert({
    where: { email: "admin@hamilton-automobile.ch" },
    update: {},
    create: {
      email: "admin@hamilton-automobile.ch",
      passwordHash,
      firstName: "Admin",
      lastName: "Hamilton",
      phone: "+41 21 802 35 09",
      roleId: superAdminRole.id,
    },
  });

  console.log("Default admin user created: admin@hamilton-automobile.ch / admin123");

  // ============================================================
  // PIPELINE STAGES
  // ============================================================
  const stages = [
    { name: "Nouveau", slug: "nouveau", color: "#6B7280", sortOrder: 0, isDefault: true },
    { name: "Prise de contact", slug: "prise-de-contact", color: "#3B82F6", sortOrder: 1 },
    { name: "Essai routier", slug: "essai-routier", color: "#8B5CF6", sortOrder: 2 },
    { name: "Negociation", slug: "negociation", color: "#F59E0B", sortOrder: 3 },
    { name: "Offre envoyee", slug: "offre-envoyee", color: "#F97316", sortOrder: 4 },
    { name: "Financement", slug: "financement", color: "#06B6D4", sortOrder: 5 },
    { name: "Gagne", slug: "gagne", color: "#22C55E", sortOrder: 6, isClosed: true, isWon: true },
    { name: "Perdu", slug: "perdu", color: "#EF4444", sortOrder: 7, isClosed: true },
  ];

  for (const stage of stages) {
    await prisma.pipelineStage.upsert({
      where: { slug: stage.slug },
      update: {},
      create: {
        name: stage.name,
        slug: stage.slug,
        color: stage.color,
        sortOrder: stage.sortOrder,
        isDefault: stage.isDefault || false,
        isClosed: stage.isClosed || false,
        isWon: stage.isWon || false,
      },
    });
  }

  console.log("Pipeline stages seeded");

  // ============================================================
  // APPOINTMENT TYPES
  // ============================================================
  const appointmentTypes = [
    { name: "Visite showroom", slug: "visite-showroom", color: "#3B82F6", duration: 30 },
    { name: "Essai routier", slug: "essai-routier", color: "#8B5CF6", duration: 60 },
    { name: "Consultation financement", slug: "financement", color: "#06B6D4", duration: 45 },
    { name: "Livraison vehicule", slug: "livraison", color: "#22C55E", duration: 60 },
    { name: "Expertise / reprise", slug: "expertise", color: "#F59E0B", duration: 45 },
    { name: "Appel telephonique", slug: "appel", color: "#6B7280", duration: 15 },
  ];

  for (const type of appointmentTypes) {
    await prisma.appointmentType.upsert({
      where: { slug: type.slug },
      update: {},
      create: {
        name: type.name,
        slug: type.slug,
        color: type.color,
        duration: type.duration,
      },
    });
  }

  console.log("Appointment types seeded");

  // ============================================================
  // DOCUMENT CATEGORIES
  // ============================================================
  const documentCategories = [
    { name: "Contrat de vente", slug: "contrat-vente", sortOrder: 0 },
    { name: "Facture", slug: "facture", sortOrder: 1 },
    { name: "Bon de reservation", slug: "bon-reservation", sortOrder: 2 },
    { name: "Contrat depot-vente", slug: "contrat-depot-vente", sortOrder: 3 },
    { name: "Expertise", slug: "expertise", sortOrder: 4 },
    { name: "Piece d'identite", slug: "piece-identite", sortOrder: 5 },
    { name: "Permis de conduire", slug: "permis", sortOrder: 6 },
    { name: "Correspondance", slug: "correspondance", sortOrder: 7 },
    { name: "Autre", slug: "autre", sortOrder: 8 },
  ];

  for (const cat of documentCategories) {
    await prisma.documentCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        sortOrder: cat.sortOrder,
      },
    });
  }

  console.log("Document categories seeded");

  // ============================================================
  // VEHICLE CATEGORIES
  // ============================================================
  const vehicleCategories = [
    { name: "Sport", slug: "sport", sortOrder: 0 },
    { name: "Prestige", slug: "prestige", sortOrder: 1 },
    { name: "SUV", slug: "suv", sortOrder: 2 },
    { name: "Berline", slug: "berline", sortOrder: 3 },
    { name: "Cabriolet", slug: "cabriolet", sortOrder: 4 },
    { name: "Coupe", slug: "coupe", sortOrder: 5 },
    { name: "Classique", slug: "classique", sortOrder: 6 },
    { name: "Utilitaire", slug: "utilitaire", sortOrder: 7 },
  ];

  for (const cat of vehicleCategories) {
    await prisma.vehicleCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        sortOrder: cat.sortOrder,
      },
    });
  }

  console.log("Vehicle categories seeded");

  // ============================================================
  // DEFAULT TAGS
  // ============================================================
  const tags = [
    { name: "VIP", color: "#F59E0B" },
    { name: "Entreprise", color: "#3B82F6" },
    { name: "Recurrent", color: "#8B5CF6" },
    { name: "Depot-vente", color: "#06B6D4" },
    { name: "Reprise", color: "#22C55E" },
    { name: "Mandat", color: "#F97316" },
    { name: "Prospect", color: "#6B7280" },
    { name: "A relancer", color: "#EF4444" },
  ];

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: {},
      create: {
        name: tag.name,
        color: tag.color,
      },
    });
  }

  console.log("Tags seeded");

  // ============================================================
  // DEFAULT SETTINGS
  // ============================================================
  const settings = [
    { key: "garage.name", value: "Hamilton Automobile AG", group: "general" },
    { key: "garage.address", value: "Route de Praz-Riond 20", group: "general" },
    { key: "garage.city", value: "1847 Rennaz", group: "general" },
    { key: "garage.canton", value: "VD", group: "general" },
    { key: "garage.country", value: "Suisse", group: "general" },
    { key: "garage.phone", value: "+41 21 802 35 09", group: "general" },
    { key: "garage.email", value: "info@hamiltonautomobile.ch", group: "general" },
    { key: "garage.website", value: "https://hamiltonautomobile.ch", group: "general" },
    {
      key: "garage.hours",
      value: JSON.stringify({
        monday: { open: "09:00", close: "18:00", lunch: { start: "12:00", end: "13:30" } },
        tuesday: { open: "09:00", close: "18:00", lunch: { start: "12:00", end: "13:30" } },
        wednesday: { open: "09:00", close: "18:00", lunch: { start: "12:00", end: "13:30" } },
        thursday: { open: "09:00", close: "18:00", lunch: { start: "12:00", end: "13:30" } },
        friday: { open: "09:00", close: "18:00", lunch: { start: "12:00", end: "13:30" } },
        saturday: { open: "09:00", close: "13:00" },
        sunday: null,
      }),
      group: "general",
    },
    { key: "garage.mapLat", value: "46.3833", group: "general" },
    { key: "garage.mapLng", value: "6.9167", group: "general" },
    { key: "hero.vehicleId", value: "", group: "hero" },
    { key: "hero.fallbackImage", value: "", group: "hero" },
    { key: "hero.title", value: "Don't Dream it, Drive it", group: "hero" },
    { key: "hero.subtitle", value: "Votre concessionnaire automobile de prestige en Suisse", group: "hero" },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: {
        key: setting.key,
        value: setting.value,
        group: setting.group,
      },
    });
  }

  console.log("Settings seeded");
  console.log("Database seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
