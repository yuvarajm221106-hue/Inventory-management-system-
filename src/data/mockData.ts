import {
  ActivityEvent,
  CycleCountSession,
  LedgerEntry,
  MonthlyMovement,
  Product,
  PurchaseReceipt,
  SalesOrder,
  StockAdjustment,
  StockIssue,
  StockTransfer,
  Supplier,
  TeamMember,
  UserProfile,
  Warehouse,
  WorkspaceSettings
} from "../types/inventory";

export const DEMO_USER: UserProfile = {
  name: "Jordan Mercer",
  email: "jordan.mercer@stockflow.example",
  role: "Enterprise Admin",
  avatarInitials: "JM"
};

export const INITIAL_SETTINGS: WorkspaceSettings = {
  organizationName: "StockFlow Logistics Corp.",
  currency: "USD",
  valuationMethod: "Weighted Average",
  defaultBarcodeFormat: "EAN-13",
  lowStockAlertEmails: true,
  strictTransferCheck: true,
  requireAdjustmentNotes: true
};

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: "sup-1",
    code: "SUP-101",
    name: "Kestrel Hardware Co.",
    contactName: "Nolan Reid",
    email: "orders@kestrelhardware.example",
    phone: "+1 (206) 555-0142",
    categoryFocus: "Electronics & Peripherals",
    leadTimeDays: 4,
    onTimeRate: 98.5,
    status: "Preferred"
  },
  {
    id: "sup-2",
    code: "SUP-102",
    name: "Northwind Telemetry",
    contactName: "Sienna Park",
    email: "supply@northwindtelemetry.example",
    phone: "+1 (512) 555-0198",
    categoryFocus: "Industrial Sensors & Scales",
    leadTimeDays: 7,
    onTimeRate: 94.2,
    status: "Preferred"
  },
  {
    id: "sup-3",
    code: "SUP-103",
    name: "Cascadia Pulp & Box",
    contactName: "Gavin Morales",
    email: "dispatch@cascadiapulp.example",
    phone: "+1 (503) 555-0174",
    categoryFocus: "Corrugated & Void-Fill Packaging",
    leadTimeDays: 3,
    onTimeRate: 96.8,
    status: "Active"
  },
  {
    id: "sup-4",
    code: "SUP-104",
    name: "Ironclad Apparel",
    contactName: "Tessa Cho",
    email: "b2b@ironcladgear.example",
    phone: "+1 (312) 555-0115",
    categoryFocus: "Safety Gear & PPE",
    leadTimeDays: 6,
    onTimeRate: 91.0,
    status: "Active"
  },
  {
    id: "sup-5",
    code: "SUP-105",
    name: "Solstice Devices",
    contactName: "Avery Quinn",
    email: "enterprise@solsticedevices.example",
    phone: "+1 (408) 555-0161",
    categoryFocus: "Rugged Mobile Terminals",
    leadTimeDays: 9,
    onTimeRate: 88.4,
    status: "Under Review"
  },
  {
    id: "sup-6",
    code: "SUP-106",
    name: "Boreal Paper Works",
    contactName: "Caleb Jensen",
    email: "sales@borealpaper.example",
    phone: "+1 (973) 555-0129",
    categoryFocus: "Thermal Labels & Rolls",
    leadTimeDays: 3,
    onTimeRate: 99.1,
    status: "Preferred"
  }
];

export const INITIAL_WAREHOUSES: Warehouse[] = [
  {
    id: "wh-sea",
    code: "SEA-01",
    name: "Seattle Fulfillment Hub",
    address: "2400 Harbor Island Way",
    city: "Seattle",
    state: "WA",
    manager: "Hannah Brooks",
    capacityUnits: 12000,
    zones: 8,
    status: "Active"
  },
  {
    id: "wh-aus",
    code: "AUS-02",
    name: "Austin Distribution Center",
    address: "810 Logistics Parkway, Bldg C",
    city: "Austin",
    state: "TX",
    manager: "Devon Castillo",
    capacityUnits: 9500,
    zones: 6,
    status: "Active"
  },
  {
    id: "wh-ewr",
    code: "EWR-03",
    name: "Newark East Coast Depot",
    address: "115 Port Newark Terminal Rd",
    city: "Newark",
    state: "NJ",
    manager: "Priya Nair",
    capacityUnits: 7200,
    zones: 5,
    status: "Near Capacity"
  },
  {
    id: "wh-ord",
    code: "ORD-04",
    name: "Chicago Midwest Annex",
    address: "4920 W Industrial Blvd",
    city: "Chicago",
    state: "IL",
    manager: "Liam O'Connor",
    capacityUnits: 6000,
    zones: 4,
    status: "Active"
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    sku: "SF-EL-1042",
    barcode: "8901240010427",
    barcodeFormat: "EAN-13",
    name: "ApexPro Wireless Barcode Scanner",
    description: "2D omnidirectional handheld laser scanner with USB-C cradle and 18-hour battery.",
    category: "Electronics",
    supplier: "Kestrel Hardware Co.",
    unitCost: 118.0,
    sellingPrice: 199.0,
    reorderPoint: 140,
    binLocation: "A2-R04-B1",
    status: "Active",
    stockByWarehouse: { "wh-sea": 180, "wh-aus": 125, "wh-ewr": 95, "wh-ord": 60 },
    updatedAt: "2026-12-17"
  },
  {
    id: "prod-2",
    sku: "SF-IN-2085",
    barcode: "8901240020853",
    barcodeFormat: "EAN-13",
    name: "Vortex RFID Pallet Reader v3",
    description: "Long-range UHF dock-door RFID portal reader supporting 900 tags/sec.",
    category: "Industrial",
    supplier: "Northwind Telemetry",
    unitCost: 340.0,
    sellingPrice: 549.0,
    reorderPoint: 90,
    binLocation: "B1-R02-B4",
    status: "Low Stock",
    stockByWarehouse: { "wh-sea": 28, "wh-aus": 22, "wh-ewr": 14, "wh-ord": 10 },
    updatedAt: "2026-12-18"
  },
  {
    id: "prod-3",
    sku: "SF-PK-3310",
    barcode: "036000291452",
    barcodeFormat: "UPC-A",
    name: "Heavy-Duty Corrugated Mailer (50-Pack)",
    description: "Double-wall 32 ECT kraft corrugated shipping boxes (14x10x8 in).",
    category: "Packaging",
    supplier: "Cascadia Pulp & Box",
    unitCost: 24.5,
    sellingPrice: 46.0,
    reorderPoint: 500,
    binLocation: "C4-R11-B2",
    status: "Active",
    stockByWarehouse: { "wh-sea": 920, "wh-aus": 780, "wh-ewr": 640, "wh-ord": 410 },
    updatedAt: "2026-12-16"
  },
  {
    id: "prod-4",
    sku: "SF-PR-4120",
    barcode: "SF4120-THERM-88",
    barcodeFormat: "CODE-128",
    name: "Thermal Shipping Label Printer 4x6",
    description: "300 DPI direct thermal high-speed label printer with Ethernet & USB.",
    category: "Peripherals",
    supplier: "Kestrel Hardware Co.",
    unitCost: 145.0,
    sellingPrice: 249.0,
    reorderPoint: 120,
    binLocation: "A1-R08-B3",
    status: "Active",
    stockByWarehouse: { "wh-sea": 110, "wh-aus": 85, "wh-ewr": 65, "wh-ord": 48 },
    updatedAt: "2026-12-15"
  },
  {
    id: "prod-5",
    sku: "SF-SG-5091",
    barcode: "8901240050911",
    barcodeFormat: "EAN-13",
    name: "Hi-Vis Insulated Warehouse Vest",
    description: "ANSI Class 2 reflective safety vest with scanner holster pocket.",
    category: "Safety Gear",
    supplier: "Ironclad Apparel",
    unitCost: 19.0,
    sellingPrice: 38.0,
    reorderPoint: 300,
    binLocation: "D2-R03-B6",
    status: "Low Stock",
    stockByWarehouse: { "wh-sea": 65, "wh-aus": 50, "wh-ewr": 42, "wh-ord": 28 },
    updatedAt: "2026-12-17"
  },
  {
    id: "prod-6",
    sku: "SF-EL-1190",
    barcode: "8901240011905",
    barcodeFormat: "EAN-13",
    name: "Rugged Android Warehouse Tablet 10\"",
    description: "IP65 drop-resistant picking tablet with glove-touch display and Wi-Fi 6.",
    category: "Electronics",
    supplier: "Solstice Devices",
    unitCost: 295.0,
    sellingPrice: 479.0,
    reorderPoint: 80,
    binLocation: "A3-R01-B2",
    status: "Active",
    stockByWarehouse: { "wh-sea": 72, "wh-aus": 48, "wh-ewr": 54, "wh-ord": 30 },
    updatedAt: "2026-12-18"
  },
  {
    id: "prod-7",
    sku: "SF-PK-3490",
    barcode: "036000842109",
    barcodeFormat: "UPC-A",
    name: "Biodegradable Void-Fill Cushion Roll",
    description: "Perforated kraft honeycomb protective wrap roll, 15 in x 750 ft.",
    category: "Packaging",
    supplier: "Cascadia Pulp & Box",
    unitCost: 31.0,
    sellingPrice: 59.0,
    reorderPoint: 350,
    binLocation: "C3-R06-B5",
    status: "Active",
    stockByWarehouse: { "wh-sea": 410, "wh-aus": 390, "wh-ewr": 320, "wh-ord": 270 },
    updatedAt: "2026-12-14"
  },
  {
    id: "prod-8",
    sku: "SF-IN-2240",
    barcode: "SF2240-SCALE-15",
    barcodeFormat: "CODE-128",
    name: "Digital Floor Bench Scale (300 lb)",
    description: "Stainless steel shipping scale with backlit pole readout and RS-232 port.",
    category: "Industrial",
    supplier: "Northwind Telemetry",
    unitCost: 210.0,
    sellingPrice: 365.0,
    reorderPoint: 60,
    binLocation: "B3-R05-B1",
    status: "Out of Stock",
    stockByWarehouse: { "wh-sea": 0, "wh-aus": 0, "wh-ewr": 0, "wh-ord": 0 },
    updatedAt: "2026-12-18"
  },
  {
    id: "prod-9",
    sku: "SF-PR-4315",
    barcode: "036000511204",
    barcodeFormat: "UPC-A",
    name: "Direct Thermal 4x6 Labels (1,000 Roll)",
    description: "Smudge-resistant adhesive shipping labels compatible with Zebra & Rollo.",
    category: "Peripherals",
    supplier: "Boreal Paper Works",
    unitCost: 11.5,
    sellingPrice: 24.0,
    reorderPoint: 600,
    binLocation: "A1-R09-B1",
    status: "Active",
    stockByWarehouse: { "wh-sea": 840, "wh-aus": 690, "wh-ewr": 510, "wh-ord": 440 },
    updatedAt: "2026-12-16"
  },
  {
    id: "prod-10",
    sku: "SF-SG-5210",
    barcode: "8901240052106",
    barcodeFormat: "EAN-13",
    name: "Composite-Toe Grip Work Boots",
    description: "Slip-resistant electrical-hazard rated warehouse footwear.",
    category: "Safety Gear",
    supplier: "Ironclad Apparel",
    unitCost: 58.0,
    sellingPrice: 112.0,
    reorderPoint: 150,
    binLocation: "D1-R07-B2",
    status: "Active",
    stockByWarehouse: { "wh-sea": 115, "wh-aus": 92, "wh-ewr": 74, "wh-ord": 55 },
    updatedAt: "2026-12-13"
  }
];

export const INITIAL_RECEIPTS: PurchaseReceipt[] = [
  {
    id: "rcp-1",
    receiptNumber: "RCP-2026-410",
    poNumber: "PO-88412",
    supplier: "Kestrel Hardware Co.",
    warehouseId: "wh-sea",
    expectedDate: "2026-12-18",
    receivedDate: "2026-12-18",
    status: "Pending Inspection",
    items: [
      { productId: "prod-1", orderedQty: 80, receivedQty: 80, unitCost: 118.0 },
      { productId: "prod-4", orderedQty: 45, receivedQty: 45, unitCost: 145.0 }
    ],
    notes: "Pallet seals verified on Dock 4; awaiting QA barcode scan."
  },
  {
    id: "rcp-2",
    receiptNumber: "RCP-2026-409",
    poNumber: "PO-88390",
    supplier: "Northwind Telemetry",
    warehouseId: "wh-aus",
    expectedDate: "2026-12-17",
    receivedDate: "2026-12-17",
    status: "Received",
    items: [{ productId: "prod-2", orderedQty: 30, receivedQty: 30, unitCost: 340.0 }],
    notes: "Put-away completed in Zone B."
  },
  {
    id: "rcp-3",
    receiptNumber: "RCP-2026-408",
    poNumber: "PO-88355",
    supplier: "Cascadia Pulp & Box",
    warehouseId: "wh-ewr",
    expectedDate: "2026-12-15",
    receivedDate: "2026-12-16",
    status: "Partial",
    items: [
      { productId: "prod-3", orderedQty: 300, receivedQty: 220, unitCost: 24.5 },
      { productId: "prod-7", orderedQty: 150, receivedQty: 150, unitCost: 31.0 }
    ],
    notes: "Backordered 80 cases of corrugated mailers arriving Dec 21."
  }
];

export const INITIAL_TRANSFERS: StockTransfer[] = [
  {
    id: "trf-1",
    transferNumber: "TRF-8821",
    fromWarehouseId: "wh-sea",
    toWarehouseId: "wh-ewr",
    productId: "prod-1",
    quantity: 35,
    carrier: "BlueLine Freight",
    createdAt: "2026-12-17",
    etaDate: "2026-12-20",
    status: "In Transit",
    requestedBy: "Priya Nair"
  },
  {
    id: "trf-2",
    transferNumber: "TRF-8819",
    fromWarehouseId: "wh-aus",
    toWarehouseId: "wh-ord",
    productId: "prod-3",
    quantity: 120,
    carrier: "Summit Express",
    createdAt: "2026-12-15",
    etaDate: "2026-12-17",
    status: "Completed",
    requestedBy: "Liam O'Connor"
  },
  {
    id: "trf-3",
    transferNumber: "TRF-8824",
    fromWarehouseId: "wh-sea",
    toWarehouseId: "wh-aus",
    productId: "prod-6",
    quantity: 15,
    carrier: "Internal Fleet #4",
    createdAt: "2026-12-18",
    etaDate: "2026-12-21",
    status: "Pending",
    requestedBy: "Devon Castillo"
  }
];

export const INITIAL_ADJUSTMENTS: StockAdjustment[] = [
  {
    id: "adj-1",
    adjustmentNumber: "ADJ-501",
    warehouseId: "wh-ewr",
    productId: "prod-5",
    quantityDelta: -8,
    reason: "Damaged",
    adjustedBy: "Priya Nair",
    createdAt: "2026-12-17",
    notes: "Water exposure near loading bay 2 during storm."
  },
  {
    id: "adj-2",
    adjustmentNumber: "ADJ-500",
    warehouseId: "wh-sea",
    productId: "prod-9",
    quantityDelta: 24,
    reason: "Found Stock",
    adjustedBy: "Hannah Brooks",
    createdAt: "2026-12-16",
    notes: "Unscanned overflow carton located on Mezzanine Shelf A."
  },
  {
    id: "adj-3",
    adjustmentNumber: "ADJ-499",
    warehouseId: "wh-ord",
    productId: "prod-2",
    quantityDelta: -2,
    reason: "Quality Hold",
    adjustedBy: "Liam O'Connor",
    createdAt: "2026-12-14",
    notes: "Firmware calibration check required before dispatch."
  }
];

export const INITIAL_ISSUES: StockIssue[] = [
  {
    id: "iss-1",
    issueNumber: "ISS-304",
    warehouseId: "wh-sea",
    productId: "prod-9",
    quantity: 45,
    department: "Packaging Line",
    workOrder: "WO-9910",
    issuedBy: "Hannah Brooks",
    createdAt: "2026-12-18",
    notes: "Weekly thermal label replenishment for Pack Stations 1–8."
  },
  {
    id: "iss-2",
    issueNumber: "ISS-303",
    warehouseId: "wh-aus",
    productId: "prod-1",
    quantity: 6,
    department: "Fulfillment Ops",
    workOrder: "WO-9884",
    issuedBy: "Devon Castillo",
    createdAt: "2026-12-16",
    notes: "Issued to seasonal outbound picking team."
  }
];

export const INITIAL_CYCLE_COUNTS: CycleCountSession[] = [
  {
    id: "cc-1",
    countNumber: "CC-2026-19",
    warehouseId: "wh-sea",
    zone: "Zone A (Electronics)",
    assignee: "Hannah Brooks",
    scheduledDate: "2026-12-18",
    status: "In Progress",
    reconciled: false,
    lines: [
      { productId: "prod-1", systemQty: 180, countedQty: 178 },
      { productId: "prod-4", systemQty: 110, countedQty: 110 },
      { productId: "prod-6", systemQty: 72, countedQty: null }
    ]
  },
  {
    id: "cc-2",
    countNumber: "CC-2026-18",
    warehouseId: "wh-aus",
    zone: "Zone C (Packaging)",
    assignee: "Devon Castillo",
    scheduledDate: "2026-12-16",
    status: "Completed",
    reconciled: true,
    lines: [
      { productId: "prod-3", systemQty: 780, countedQty: 780 },
      { productId: "prod-7", systemQty: 390, countedQty: 388 }
    ]
  },
  {
    id: "cc-3",
    countNumber: "CC-2026-20",
    warehouseId: "wh-ewr",
    zone: "Zone D (Safety Gear)",
    assignee: "Priya Nair",
    scheduledDate: "2026-12-20",
    status: "Scheduled",
    reconciled: false,
    lines: [
      { productId: "prod-5", systemQty: 42, countedQty: null },
      { productId: "prod-10", systemQty: 74, countedQty: null }
    ]
  }
];

export const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: "led-1",
    refNumber: "ISS-304",
    type: "Stock Issue",
    warehouseLabel: "SEA-01",
    productSku: "SF-PR-4315",
    productName: "Direct Thermal 4x6 Labels (1,000 Roll)",
    quantityChange: -45,
    actor: "Hannah Brooks",
    date: "2026-12-18",
    notes: "Issued to Packaging Line (WO-9910)"
  },
  {
    id: "led-2",
    refNumber: "RCP-2026-409",
    type: "Receipt",
    warehouseLabel: "AUS-02",
    productSku: "SF-IN-2085",
    productName: "Vortex RFID Pallet Reader v3",
    quantityChange: 30,
    actor: "Devon Castillo",
    date: "2026-12-17",
    notes: "PO-88390 put-away complete"
  },
  {
    id: "led-3",
    refNumber: "ADJ-501",
    type: "Adjustment",
    warehouseLabel: "EWR-03",
    productSku: "SF-SG-5091",
    productName: "Hi-Vis Insulated Warehouse Vest",
    quantityChange: -8,
    actor: "Priya Nair",
    date: "2026-12-17",
    notes: "Damaged near loading bay 2"
  },
  {
    id: "led-4",
    refNumber: "CC-2026-18",
    type: "Cycle Reconciliation",
    warehouseLabel: "AUS-02",
    productSku: "SF-PK-3490",
    productName: "Biodegradable Void-Fill Cushion Roll",
    quantityChange: -2,
    actor: "Devon Castillo",
    date: "2026-12-16",
    notes: "Cycle count variance reconciled"
  },
  {
    id: "led-5",
    refNumber: "TRF-8819",
    type: "Transfer",
    warehouseLabel: "AUS-02 → ORD-04",
    productSku: "SF-PK-3310",
    productName: "Heavy-Duty Corrugated Mailer (50-Pack)",
    quantityChange: 120,
    actor: "Liam O'Connor",
    date: "2026-12-15",
    notes: "Summit Express inter-site transfer completed"
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: "usr-1",
    name: "Jordan Mercer",
    email: "jordan.mercer@stockflow.example",
    role: "Admin",
    warehouseCode: "ALL",
    status: "Active",
    lastActive: "Online now"
  },
  {
    id: "usr-2",
    name: "Hannah Brooks",
    email: "hannah.brooks@stockflow.example",
    role: "Warehouse Manager",
    warehouseCode: "SEA-01",
    status: "Active",
    lastActive: "12 mins ago"
  },
  {
    id: "usr-3",
    name: "Devon Castillo",
    email: "devon.castillo@stockflow.example",
    role: "Warehouse Manager",
    warehouseCode: "AUS-02",
    status: "Active",
    lastActive: "1 hour ago"
  },
  {
    id: "usr-4",
    name: "Priya Nair",
    email: "priya.nair@stockflow.example",
    role: "Auditor",
    warehouseCode: "EWR-03",
    status: "Active",
    lastActive: "Today, 09:40"
  },
  {
    id: "usr-5",
    name: "Liam O'Connor",
    email: "liam.oconnor@stockflow.example",
    role: "Inventory Clerk",
    warehouseCode: "ORD-04",
    status: "Active",
    lastActive: "Yesterday"
  },
  {
    id: "usr-6",
    name: "Maya Lin",
    email: "maya.lin@stockflow.example",
    role: "Viewer",
    warehouseCode: "SEA-01",
    status: "Invited",
    lastActive: "Invite sent"
  }
];

export const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: "act-1",
    type: "receipt",
    title: "Receipt RCP-2026-410 arrived at Seattle Hub",
    detail: "125 units from Kestrel Hardware Co. awaiting QA inspection.",
    timestamp: "18 mins ago"
  },
  {
    id: "act-2",
    type: "issue",
    title: "Stock Issue ISS-304 dispatched (SEA-01)",
    detail: "45 rolls of Direct Thermal 4x6 Labels to Packaging Line.",
    timestamp: "42 mins ago"
  },
  {
    id: "act-3",
    type: "transfer",
    title: "Transfer TRF-8824 queued (SEA-01 → AUS-02)",
    detail: "15 units of Rugged Android Warehouse Tablet 10\".",
    timestamp: "1 hour ago"
  },
  {
    id: "act-4",
    type: "adjustment",
    title: "Adjustment ADJ-501 logged at Newark Depot",
    detail: "-8 units of Hi-Vis Insulated Warehouse Vest (Damaged).",
    timestamp: "Yesterday"
  },
  {
    id: "act-5",
    type: "cycle-count",
    title: "Cycle Count CC-2026-18 reconciled",
    detail: "Austin Zone C verified with 99.8% unit accuracy.",
    timestamp: "2 days ago"
  }
];

export const MONTHLY_MOVEMENT: MonthlyMovement[] = [
  { month: "Jul", inbound: 2140, outbound: 1890, valuationK: 420 },
  { month: "Aug", inbound: 2480, outbound: 2110, valuationK: 452 },
  { month: "Sep", inbound: 2290, outbound: 2340, valuationK: 446 },
  { month: "Oct", inbound: 2810, outbound: 2520, valuationK: 488 },
  { month: "Nov", inbound: 3190, outbound: 2940, valuationK: 524 },
  { month: "Dec", inbound: 3420, outbound: 3080, valuationK: 562 }
];

export const INITIAL_SALES: SalesOrder[] = [
  {
    id: "so-1",
    orderNumber: "SO-2026-901",
    customerName: "Cascade Logistics Group",
    warehouseId: "wh-sea",
    productId: "prod-1",
    quantity: 45,
    unitPrice: 199,
    date: "2026-12-18",
    status: "Fulfilled",
    notes: "Q4 scanner fleet expansion"
  },
  {
    id: "so-2",
    orderNumber: "SO-2026-902",
    customerName: "Northstar Fulfillment LLC",
    warehouseId: "wh-ewr",
    productId: "prod-4",
    quantity: 22,
    unitPrice: 289,
    date: "2026-12-17",
    status: "Fulfilled",
    notes: "Thermal printer rollout for Newark lanes"
  },
  {
    id: "so-3",
    orderNumber: "SO-2026-903",
    customerName: "Apex Cold Chain",
    warehouseId: "wh-ord",
    productId: "prod-5",
    quantity: 120,
    unitPrice: 68,
    date: "2026-12-16",
    status: "Fulfilled",
    notes: "Winter PPE replenishment"
  },
  {
    id: "so-4",
    orderNumber: "SO-2026-904",
    customerName: "LoneStar Distribution",
    warehouseId: "wh-aus",
    productId: "prod-3",
    quantity: 350,
    unitPrice: 36,
    date: "2026-12-15",
    status: "Fulfilled",
    notes: "Monthly carton & tape bundle"
  },
  {
    id: "so-5",
    orderNumber: "SO-2026-905",
    customerName: "Meridian Robotics",
    warehouseId: "wh-sea",
    productId: "prod-2",
    quantity: 8,
    unitPrice: 825,
    date: "2026-12-14",
    status: "Fulfilled",
    notes: "Pallet jack units for Bay 4"
  }
];
