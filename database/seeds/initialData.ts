import { CreatePieceType } from "@/database/models/PieceTypeModel";
import { CreateCategory } from "@/database/models/PieceCategoryModel";
import { CreateMaintenanceType } from "@/database/models/MaintenanceTypeModel";
import { CreateCategoryMaintenanceLink } from "@/database/models/CategoryMaintenanceLinksModel";

const initialTypes: CreatePieceType[] = [
  {
    name: "Transmission",
    description: "Drivetrain and power transfer components",
  },
  { name: "Braking", description: "Braking system components" },
  {
    name: "Wheels",
    description: "Wheels, tires, and related components",
  },
  { name: "Suspension", description: "Suspension and shock components" },
  { name: "Peripherical", description: "Peripherical system components" },
];

const initialCategories: CreateCategory[] = [
  // Transmission (typeId: 1)
  { typeId: 1, name: "Chain", description: "Bike chain" }, // Id: 1
  { typeId: 1, name: "Cassette", description: "Rear gear cassette" }, // Id: 2
  { typeId: 1, name: "Chainring", description: "Front chainrings" }, // Id: 3
  {
    typeId: 1,
    name: "Derailleur",
    description: "Front and rear derailleurs",
  }, // Id: 4
  { typeId: 1, name: "Shifters", description: "Gear shifters" }, // Id: 5

  // Braking (typeId: 2)
  {
    typeId: 2,
    name: "Front/Rear Brakes",
    description: "Brake caliper and levers",
  }, // Id: 6
  { typeId: 2, name: "Brake Rotors", description: "Disc brake rotors" }, // Id: 7
  { typeId: 2, name: "Brake Pads", description: "Disc or rim brake pads" }, // Id: 8

  // Wheels (typeId: 3)
  { typeId: 3, name: "Tires", description: "What touches the ground" }, // Id: 9
  { typeId: 3, name: "Rim", description: "Where the tire seats" }, // Id: 10

  // Suspension (typeId: 4)
  { typeId: 4, name: "Front Fork", description: "Front suspension fork" }, // Id: 11
  { typeId: 4, name: "Rear Shock", description: "Rear suspension shock" }, // Id: 12

  //Peripherical (typeId: 5)
  { typeId: 5, name: "Seat", description: "Where you put your ass" }, // Id: 13
  { typeId: 5, name: "Seat post", description: "The seat's shaft" }, // Id: 14
  {
    typeId: 5,
    name: "Pedals",
    description: "Press your pedals to move forward",
  }, // Id: 15
];

const initialMaintenanceTypes: CreateMaintenanceType[] = [
  { // Id: 1
    name: "Replace",
    description: "Replace worn or damaged component",
    isCritical: true,
  },
  { // Id: 2
    name: "Bleed",
    description: "Bleed hydraulic system",
    isCritical: true,
  },
  { //Id: 3
    name: "Revision",
    description: "General maintenance",
    isCritical: true,
  },
  { // Id: 4
    name: "Tubeless",
    description: "Add sealant in the tire",
    isCritical: false,
  },
  { // Id: 5
    name: "Inspection",
    description: "Visual inspection for wear and damage",
    isCritical: false,
  },
  { // Id: 6
    name: "Adjustment",
    description: "Adjust tension, alignment, or settings",
    isCritical: false,
  },
  { // Id: 7
    name: "Other",
    description: "Anyhting tha is not in the maintenance list",
    isCritical: false,
  }
];

const initialCategoryMaintenanceLinks: CreateCategoryMaintenanceLink[] = [
  // ── Chain (1) ──────────────────────────────────────────────────────────────
  // Chains wear fast; replace yearly or ~2000 km, inspect every 500 km
  {
    categoryId: 1,
    maintenanceTypeId: 1,
    recommendedKm: 2000,
    recommendedDays: 365,
  }, // Replace
  {
    categoryId: 1,
    maintenanceTypeId: 5,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 1,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 1,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Cassette (2) ───────────────────────────────────────────────────────────
  // Cassettes last ~2–3 chains; replace every ~2 years or 4000 km
  {
    categoryId: 2,
    maintenanceTypeId: 1,
    recommendedKm: 4000,
    recommendedDays: 728,
  }, // Replace
  {
    categoryId: 2,
    maintenanceTypeId: 5,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 2,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Chainring (3) ──────────────────────────────────────────────────────────
  // Chainrings wear slower; replace every ~3 years or 6000 km
  {
    categoryId: 3,
    maintenanceTypeId: 1,
    recommendedKm: 6000,
    recommendedDays: undefined,
  }, // Replace
  {
    categoryId: 3,
    maintenanceTypeId: 5,
    recommendedKm: 1000,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 3,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Derailleur (4) ─────────────────────────────────────────────────────────
  // No fixed lifespan; replace on damage, adjust regularly
  {
    categoryId: 4,
    maintenanceTypeId: 1,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Replace (on demand)
  {
    categoryId: 4,
    maintenanceTypeId: 6,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Adjustment
  {
    categoryId: 4,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Shifters (5) ───────────────────────────────────────────────────────────
  // No fixed lifespan; replace on damage, adjust regularly
  {
    categoryId: 5,
    maintenanceTypeId: 1,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Replace (on demand)
  {
    categoryId: 5,
    maintenanceTypeId: 6,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Adjustment
  {
    categoryId: 5,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Brake Pads (6) ─────────────────────────────────────────────────────────
  // Highly dependent on conditions; inspect every 500 km
  {
    categoryId: 6,
    maintenanceTypeId: 1,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Replace (wear-based)
  {
    categoryId: 6,
    maintenanceTypeId: 5,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 6,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Brake Rotors (7) ───────────────────────────────────────────────────────
  // Long lifespan; replace every ~3 years or 5000 km
  {
    categoryId: 7,
    maintenanceTypeId: 1,
    recommendedKm: 5000,
    recommendedDays: undefined,
  }, // Replace
  {
    categoryId: 7,
    maintenanceTypeId: 5,
    recommendedKm: 1000,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 7,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Brake System (8) ───────────────────────────────────────────────────────
  // Bleed hydraulics yearly; inspect regularly
  {
    categoryId: 8,
    maintenanceTypeId: 2,
    recommendedKm: undefined,
    recommendedDays: 365,
  }, // Bleed
  {
    categoryId: 8,
    maintenanceTypeId: 5,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 8,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 8,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Tires (9) ──────────────────────────────────────────────────────────────
  // Refresh tubeless sealant every 6 months; inspect every ride / 200 km
  {
    categoryId: 9,
    maintenanceTypeId: 4,
    recommendedKm: undefined,
    recommendedDays: 180,
  }, // Tubeless
  {
    categoryId: 9,
    maintenanceTypeId: 5,
    recommendedKm: 200,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 9,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Rim (10) ──────────────────────────────────────────────────────────────
  // Refresh tubeless sealant every 6 months; inspect every ride / 200 km
  {
    categoryId: 10,
    maintenanceTypeId: 5,
    recommendedKm: 200,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 10,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 10,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Front Fork (11) ────────────────────────────────────────────────────────
  // Full service (lowers + damper) every year or 125 h riding
  {
    categoryId: 11,
    maintenanceTypeId: 3,
    recommendedKm: undefined,
    recommendedDays: 365,
  }, // Revision
  {
    categoryId: 11,
    maintenanceTypeId: 5,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 11,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 11,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Rear Shock (12) ────────────────────────────────────────────────────────
  // Full service every year or 125 h riding
  {
    categoryId: 12,
    maintenanceTypeId: 3,
    recommendedKm: undefined,
    recommendedDays: 365,
  }, // Revision
  {
    categoryId: 12,
    maintenanceTypeId: 5,
    recommendedKm: 500,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 12,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 12,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Seat (13) ────────────────────────────────────────────────────────
  // Full service every year or 125 h riding
  {
    categoryId: 13,
    maintenanceTypeId: 5,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 13,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 13,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Seat post (14) ────────────────────────────────────────────────────────
  // Full service every year or 125 h riding
  {
    categoryId: 14,
    maintenanceTypeId: 3,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Revision
  {
    categoryId: 14,
    maintenanceTypeId: 5,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 14,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 14,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other

  // ── Pedals (15) ────────────────────────────────────────────────────────
  // Full service every year or 125 h riding
  {
    categoryId: 15,
    maintenanceTypeId: 5,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Inspection
  {
    categoryId: 15,
    maintenanceTypeId: 6,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Adjustment (on demand)
  {
    categoryId: 15,
    maintenanceTypeId: 7,
    recommendedKm: undefined,
    recommendedDays: undefined,
  }, // Other
];

export {
  initialTypes,
  initialCategories,
  initialMaintenanceTypes,
  initialCategoryMaintenanceLinks,
};
