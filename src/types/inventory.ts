export type ScreenId =
  | "dashboard"
  | "products"
  | "alerts"
  | "catalog"
  | "receipts"
  | "suppliers"
  | "warehouses"
  | "transfers"
  | "adjustments"
  | "cycle-counts"
  | "reports"
  | "users"
  | "settings";

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarInitials: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  categoryFocus: string;
  leadTimeDays: number;
  onTimeRate: number;
  status: "Preferred" | "Active" | "Under Review";
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  manager: string;
  capacityUnits: number;
  zones: number;
  status: "Active" | "Near Capacity" | "Maintenance";
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  barcodeFormat: "EAN-13" | "UPC-A" | "CODE-128";
  name: string;
  description: string;
  category: "Electronics" | "Industrial" | "Packaging" | "Peripherals" | "Safety Gear";
  supplier: string;
  unitCost: number;
  sellingPrice: number;
  reorderPoint: number;
  binLocation: string;
  status: "Active" | "Low Stock" | "Out of Stock" | "Discontinued";
  stockByWarehouse: Record<string, number>;
  updatedAt: string;
}

export interface ReceiptLineItem {
  productId: string;
  orderedQty: number;
  receivedQty: number;
  unitCost: number;
}

export interface PurchaseReceipt {
  id: string;
  receiptNumber: string;
  poNumber: string;
  supplier: string;
  warehouseId: string;
  expectedDate: string;
  receivedDate: string;
  status: "Received" | "Pending Inspection" | "Partial" | "Draft";
  items: ReceiptLineItem[];
  notes: string;
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  productId: string;
  quantity: number;
  carrier: string;
  createdAt: string;
  etaDate: string;
  status: "Completed" | "In Transit" | "Pending";
  requestedBy: string;
}

export interface StockAdjustment {
  id: string;
  adjustmentNumber: string;
  warehouseId: string;
  productId: string;
  quantityDelta: number;
  reason: "Damaged" | "Shrinkage" | "Vendor Return" | "Found Stock" | "Quality Hold";
  adjustedBy: string;
  createdAt: string;
  notes: string;
}

export interface StockIssue {
  id: string;
  issueNumber: string;
  warehouseId: string;
  productId: string;
  quantity: number;
  department: "Fulfillment Ops" | "Field Maintenance" | "QA Engineering" | "Packaging Line";
  workOrder: string;
  issuedBy: string;
  createdAt: string;
  notes: string;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  warehouseId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  date: string;
  status: "Fulfilled" | "Processing";
  notes: string;
}

export interface CycleCountLine {
  productId: string;
  systemQty: number;
  countedQty: number | null;
}

export interface CycleCountSession {
  id: string;
  countNumber: string;
  warehouseId: string;
  zone: string;
  assignee: string;
  scheduledDate: string;
  status: "Completed" | "In Progress" | "Scheduled";
  reconciled: boolean;
  lines: CycleCountLine[];
}

export interface LedgerEntry {
  id: string;
  refNumber: string;
  type: "Receipt" | "Transfer" | "Adjustment" | "Stock Issue" | "Cycle Reconciliation";
  warehouseLabel: string;
  productSku: string;
  productName: string;
  quantityChange: number;
  actor: string;
  date: string;
  notes: string;
}

export interface ActivityEvent {
  id: string;
  type: "receipt" | "transfer" | "adjustment" | "cycle-count" | "product" | "issue";
  title: string;
  detail: string;
  timestamp: string;
}

export interface MonthlyMovement {
  month: string;
  inbound: number;
  outbound: number;
  valuationK: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Warehouse Manager" | "Inventory Clerk" | "Auditor" | "Viewer";
  warehouseCode: string;
  status: "Active" | "Invited" | "Suspended";
  lastActive: string;
}

export interface WorkspaceSettings {
  organizationName: string;
  currency: "USD" | "EUR" | "GBP";
  valuationMethod: "Weighted Average" | "FIFO" | "LIFO";
  defaultBarcodeFormat: "EAN-13" | "UPC-A" | "CODE-128";
  lowStockAlertEmails: boolean;
  strictTransferCheck: boolean;
  requireAdjustmentNotes: boolean;
}
