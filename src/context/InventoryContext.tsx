import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ActivityEvent,
  CycleCountSession,
  LedgerEntry,
  Product,
  PurchaseReceipt,
  SalesOrder,
  ScreenId,
  StockAdjustment,
  StockIssue,
  StockTransfer,
  Supplier,
  TeamMember,
  UserProfile,
  Warehouse,
  WorkspaceSettings
} from "../types/inventory";
import {
  DEMO_USER,
  INITIAL_ACTIVITY,
  INITIAL_ADJUSTMENTS,
  INITIAL_CYCLE_COUNTS,
  INITIAL_ISSUES,
  INITIAL_LEDGER,
  INITIAL_PRODUCTS,
  INITIAL_RECEIPTS,
  INITIAL_SALES,
  INITIAL_SETTINGS,
  INITIAL_SUPPLIERS,
  INITIAL_TEAM,
  INITIAL_TRANSFERS,
  INITIAL_WAREHOUSES
} from "../data/mockData";
import { computeProductStatus } from "../utils/format";

interface ToastMessage {
  id: string;
  text: string;
  tone?: "default" | "error";
}

interface InventoryContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  activeWarehouseFilter: string;
  setActiveWarehouseFilter: (id: string) => void;

  suppliers: Supplier[];
  warehouses: Warehouse[];
  products: Product[];
  receipts: PurchaseReceipt[];
  transfers: StockTransfer[];
  adjustments: StockAdjustment[];
  issues: StockIssue[];
  salesOrders: SalesOrder[];
  cycleCounts: CycleCountSession[];
  ledger: LedgerEntry[];
  teamMembers: TeamMember[];
  settings: WorkspaceSettings;
  activity: ActivityEvent[];
  toasts: ToastMessage[];

  login: (email: string) => void;
  logout: () => void;
  notify: (text: string, tone?: "default" | "error") => void;

  addProduct: (product: Omit<Product, "id" | "updatedAt" | "status">) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addSupplier: (supplier: Omit<Supplier, "id">) => void;
  updateSupplier: (id: string, patch: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  addWarehouse: (wh: Omit<Warehouse, "id">) => void;
  updateWarehouse: (id: string, patch: Partial<Warehouse>) => void;

  addReceipt: (receipt: Omit<PurchaseReceipt, "id" | "receiptNumber">) => void;
  markReceiptReceived: (id: string) => void;

  createTransfer: (transfer: Omit<StockTransfer, "id" | "transferNumber" | "createdAt">) => void;
  advanceTransferStatus: (id: string, nextStatus: StockTransfer["status"]) => void;

  createAdjustment: (adj: Omit<StockAdjustment, "id" | "adjustmentNumber" | "createdAt">) => void;
  createStockIssue: (issue: Omit<StockIssue, "id" | "issueNumber" | "createdAt">) => boolean;
  createSalesOrder: (sale: Omit<SalesOrder, "id" | "orderNumber" | "date">) => boolean;

  createCycleCount: (session: Omit<CycleCountSession, "id" | "countNumber" | "reconciled">) => void;
  updateCycleCountLine: (sessionId: string, productId: string, countedQty: number | null) => void;
  completeCycleCount: (sessionId: string, reconcileStock: boolean) => void;

  inviteTeamMember: (member: Omit<TeamMember, "id" | "lastActive" | "status">) => void;
  updateTeamMember: (id: string, patch: Partial<TeamMember>) => void;

  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "stockflow_ims_v1";

interface PersistedState {
  isAuthenticated?: boolean;
  user?: UserProfile;
  suppliers?: Supplier[];
  warehouses?: Warehouse[];
  products?: Product[];
  receipts?: PurchaseReceipt[];
  transfers?: StockTransfer[];
  adjustments?: StockAdjustment[];
  issues?: StockIssue[];
  salesOrders?: SalesOrder[];
  cycleCounts?: CycleCountSession[];
  ledger?: LedgerEntry[];
  teamMembers?: TeamMember[];
  settings?: WorkspaceSettings;
  activity?: ActivityEvent[];
}

function loadStoredState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedState;
  } catch {
    return {};
  }
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialCache] = useState<PersistedState>(() => loadStoredState());

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    initialCache.isAuthenticated ?? false
  );
  const [user, setUser] = useState<UserProfile>(initialCache.user ?? DEMO_USER);
  const [activeScreen, setActiveScreen] = useState<ScreenId>("dashboard");
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [activeWarehouseFilter, setActiveWarehouseFilter] = useState<string>("all");

  const [suppliers, setSuppliers] = useState<Supplier[]>(
    initialCache.suppliers ?? INITIAL_SUPPLIERS
  );
  const [warehouses, setWarehouses] = useState<Warehouse[]>(
    initialCache.warehouses ?? INITIAL_WAREHOUSES
  );
  const [products, setProducts] = useState<Product[]>(
    initialCache.products ?? INITIAL_PRODUCTS
  );
  const [receipts, setReceipts] = useState<PurchaseReceipt[]>(
    initialCache.receipts ?? INITIAL_RECEIPTS
  );
  const [transfers, setTransfers] = useState<StockTransfer[]>(
    initialCache.transfers ?? INITIAL_TRANSFERS
  );
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>(
    initialCache.adjustments ?? INITIAL_ADJUSTMENTS
  );
  const [issues, setIssues] = useState<StockIssue[]>(initialCache.issues ?? INITIAL_ISSUES);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(
    initialCache.salesOrders ?? INITIAL_SALES
  );
  const [cycleCounts, setCycleCounts] = useState<CycleCountSession[]>(
    initialCache.cycleCounts ?? INITIAL_CYCLE_COUNTS
  );
  const [ledger, setLedger] = useState<LedgerEntry[]>(initialCache.ledger ?? INITIAL_LEDGER);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(
    initialCache.teamMembers ?? INITIAL_TEAM
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(
    initialCache.settings ?? INITIAL_SETTINGS
  );
  const [activity, setActivity] = useState<ActivityEvent[]>(
    initialCache.activity ?? INITIAL_ACTIVITY
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const snapshot: PersistedState = {
        isAuthenticated,
        user,
        suppliers,
        warehouses,
        products,
        receipts,
        transfers,
        adjustments,
        issues,
        salesOrders,
        cycleCounts,
        ledger,
        teamMembers,
        settings,
        activity
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isAuthenticated,
    user,
    suppliers,
    warehouses,
    products,
    receipts,
    transfers,
    adjustments,
    issues,
    salesOrders,
    cycleCounts,
    ledger,
    teamMembers,
    settings,
    activity
  ]);

  const notify = (text: string, tone: "default" | "error" = "default") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const pushActivity = (event: Omit<ActivityEvent, "id" | "timestamp">) => {
    setActivity((prev) => [
      { ...event, id: `act-${Date.now()}`, timestamp: "Just now" },
      ...prev.slice(0, 14)
    ]);
  };

  const pushLedger = (entry: Omit<LedgerEntry, "id" | "date">) => {
    setLedger((prev) => [
      {
        ...entry,
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: new Date().toISOString().slice(0, 10)
      },
      ...prev
    ]);
  };

  const login = (email: string) => {
    const cleanEmail = email.trim() || DEMO_USER.email;
    const namePart = cleanEmail.split("@")[0].replace(/[._-]/g, " ");
    const formattedName =
      cleanEmail === DEMO_USER.email
        ? DEMO_USER.name
        : namePart.replace(/\b\w/g, (c) => c.toUpperCase());
    const initials = formattedName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join("");

    setUser({
      name: formattedName,
      email: cleanEmail,
      role: "Enterprise Admin",
      avatarInitials: initials || "SF"
    });
    setIsAuthenticated(true);
    setActiveScreen("dashboard");
    notify(`Signed in to StockFlow as ${formattedName}`);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const addProduct = (input: Omit<Product, "id" | "updatedAt" | "status">) => {
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      status: computeProductStatus(input.stockByWarehouse, input.reorderPoint),
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    setProducts((prev) => [newProduct, ...prev]);
    pushActivity({
      type: "product",
      title: `Added SKU ${newProduct.sku}`,
      detail: `${newProduct.name} registered in ${newProduct.category}.`
    });
    notify(`Product ${newProduct.sku} created.`);
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const mergedStock = patch.stockByWarehouse ?? p.stockByWarehouse;
        const mergedReorder = patch.reorderPoint ?? p.reorderPoint;
        const explicitStatus = patch.status === "Discontinued" ? "Discontinued" : undefined;
        return {
          ...p,
          ...patch,
          status: computeProductStatus(mergedStock, mergedReorder, explicitStatus),
          updatedAt: new Date().toISOString().slice(0, 10)
        };
      })
    );
    notify("Product updated.");
  };

  const deleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (target) notify(`Removed ${target.sku} from catalog.`);
  };

  const addSupplier = (input: Omit<Supplier, "id">) => {
    const supplier: Supplier = { ...input, id: `sup-${Date.now()}` };
    setSuppliers((prev) => [supplier, ...prev]);
    notify(`Supplier ${supplier.name} added.`);
  };

  const updateSupplier = (id: string, patch: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    notify("Supplier details updated.");
  };

  const deleteSupplier = (id: string) => {
    const target = suppliers.find((s) => s.id === id);
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
    if (target) notify(`Removed supplier ${target.name}.`);
  };

  const addWarehouse = (input: Omit<Warehouse, "id">) => {
    const wh: Warehouse = { ...input, id: `wh-${Date.now()}` };
    setWarehouses((prev) => [...prev, wh]);
    setProducts((prev) =>
      prev.map((p) => ({
        ...p,
        stockByWarehouse: { ...p.stockByWarehouse, [wh.id]: 0 }
      }))
    );
    notify(`Warehouse ${wh.code} added.`);
  };

  const updateWarehouse = (id: string, patch: Partial<Warehouse>) => {
    setWarehouses((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
    notify("Warehouse updated.");
  };

  const adjustWarehouseStock = (productId: string, warehouseId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const currentQty = p.stockByWarehouse[warehouseId] ?? 0;
        const nextQty = Math.max(0, currentQty + delta);
        const nextStock = { ...p.stockByWarehouse, [warehouseId]: nextQty };
        return {
          ...p,
          stockByWarehouse: nextStock,
          status: computeProductStatus(nextStock, p.reorderPoint, p.status),
          updatedAt: new Date().toISOString().slice(0, 10)
        };
      })
    );
  };

  const addReceipt = (input: Omit<PurchaseReceipt, "id" | "receiptNumber">) => {
    const num = 411 + receipts.length;
    const newReceipt: PurchaseReceipt = {
      ...input,
      id: `rcp-${Date.now()}`,
      receiptNumber: `RCP-2026-${num}`
    };
    setReceipts((prev) => [newReceipt, ...prev]);

    const wh = warehouses.find((w) => w.id === newReceipt.warehouseId);
    if (newReceipt.status === "Received") {
      newReceipt.items.forEach((line) => {
        adjustWarehouseStock(line.productId, newReceipt.warehouseId, line.receivedQty);
        const prod = products.find((p) => p.id === line.productId);
        pushLedger({
          refNumber: newReceipt.receiptNumber,
          type: "Receipt",
          warehouseLabel: wh?.code ?? newReceipt.warehouseId,
          productSku: prod?.sku ?? line.productId,
          productName: prod?.name ?? "Product",
          quantityChange: line.receivedQty,
          actor: user.name,
          notes: `${newReceipt.poNumber} received from ${newReceipt.supplier}`
        });
      });
    }
    pushActivity({
      type: "receipt",
      title: `Created ${newReceipt.receiptNumber} (${newReceipt.poNumber})`,
      detail: `Supplier ${newReceipt.supplier} — ${newReceipt.status}.`
    });
    notify(`Purchase receipt ${newReceipt.receiptNumber} saved.`);
  };

  const markReceiptReceived = (id: string) => {
    const target = receipts.find((r) => r.id === id);
    if (!target || target.status === "Received") return;

    const wh = warehouses.find((w) => w.id === target.warehouseId);

    setReceipts((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Received",
              receivedDate: new Date().toISOString().slice(0, 10),
              items: r.items.map((it) => ({ ...it, receivedQty: it.orderedQty }))
            }
          : r
      )
    );

    target.items.forEach((line) => {
      const pendingDelta =
        target.status === "Partial" ? Math.max(0, line.orderedQty - line.receivedQty) : line.orderedQty;
      if (pendingDelta > 0) {
        adjustWarehouseStock(line.productId, target.warehouseId, pendingDelta);
        const prod = products.find((p) => p.id === line.productId);
        pushLedger({
          refNumber: target.receiptNumber,
          type: "Receipt",
          warehouseLabel: wh?.code ?? target.warehouseId,
          productSku: prod?.sku ?? line.productId,
          productName: prod?.name ?? "Product",
          quantityChange: pendingDelta,
          actor: user.name,
          notes: `${target.poNumber} inspected & received`
        });
      }
    });

    pushActivity({
      type: "receipt",
      title: `${target.receiptNumber} marked Received`,
      detail: `Inventory posted to ${wh?.name ?? "warehouse"} stock.`
    });
    notify(`${target.receiptNumber} received and stock updated.`);
  };

  const createTransfer = (input: Omit<StockTransfer, "id" | "transferNumber" | "createdAt">) => {
    const num = 8825 + transfers.length;
    const newTransfer: StockTransfer = {
      ...input,
      id: `trf-${Date.now()}`,
      transferNumber: `TRF-${num}`,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setTransfers((prev) => [newTransfer, ...prev]);

    if (newTransfer.status === "Completed") {
      adjustWarehouseStock(newTransfer.productId, newTransfer.fromWarehouseId, -newTransfer.quantity);
      adjustWarehouseStock(newTransfer.productId, newTransfer.toWarehouseId, newTransfer.quantity);
    }

    pushActivity({
      type: "transfer",
      title: `Transfer ${newTransfer.transferNumber} created`,
      detail: `${newTransfer.quantity} units scheduled via ${newTransfer.carrier}.`
    });
    notify(`Stock transfer ${newTransfer.transferNumber} created.`);
  };

  const advanceTransferStatus = (id: string, nextStatus: StockTransfer["status"]) => {
    const target = transfers.find((t) => t.id === id);
    if (!target || target.status === nextStatus) return;

    if (nextStatus === "Completed" && target.status !== "Completed") {
      adjustWarehouseStock(target.productId, target.fromWarehouseId, -target.quantity);
      adjustWarehouseStock(target.productId, target.toWarehouseId, target.quantity);

      const fromWh = warehouses.find((w) => w.id === target.fromWarehouseId);
      const toWh = warehouses.find((w) => w.id === target.toWarehouseId);
      const prod = products.find((p) => p.id === target.productId);
      pushLedger({
        refNumber: target.transferNumber,
        type: "Transfer",
        warehouseLabel: `${fromWh?.code ?? "?"} → ${toWh?.code ?? "?"}`,
        productSku: prod?.sku ?? target.productId,
        productName: prod?.name ?? "Product",
        quantityChange: target.quantity,
        actor: user.name,
        notes: `${target.carrier} inter-site transfer completed`
      });
    }

    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );
    pushActivity({
      type: "transfer",
      title: `${target.transferNumber} moved to ${nextStatus}`,
      detail: `${target.quantity} units updated.`
    });
    notify(`${target.transferNumber} is now ${nextStatus}.`);
  };

  const createAdjustment = (
    input: Omit<StockAdjustment, "id" | "adjustmentNumber" | "createdAt">
  ) => {
    const num = 502 + adjustments.length;
    const adj: StockAdjustment = {
      ...input,
      id: `adj-${Date.now()}`,
      adjustmentNumber: `ADJ-${num}`,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setAdjustments((prev) => [adj, ...prev]);
    adjustWarehouseStock(adj.productId, adj.warehouseId, adj.quantityDelta);

    const wh = warehouses.find((w) => w.id === adj.warehouseId);
    const prod = products.find((p) => p.id === adj.productId);
    pushLedger({
      refNumber: adj.adjustmentNumber,
      type: "Adjustment",
      warehouseLabel: wh?.code ?? adj.warehouseId,
      productSku: prod?.sku ?? adj.productId,
      productName: prod?.name ?? "Product",
      quantityChange: adj.quantityDelta,
      actor: adj.adjustedBy,
      notes: `${adj.reason}: ${adj.notes}`
    });

    pushActivity({
      type: "adjustment",
      title: `Adjustment ${adj.adjustmentNumber} (${adj.quantityDelta > 0 ? "+" : ""}${adj.quantityDelta})`,
      detail: `Reason: ${adj.reason}.`
    });
    notify(`Adjustment ${adj.adjustmentNumber} applied to stock.`);
  };

  const createStockIssue = (
    input: Omit<StockIssue, "id" | "issueNumber" | "createdAt">
  ): boolean => {
    const prod = products.find((p) => p.id === input.productId);
    const available = prod?.stockByWarehouse[input.warehouseId] ?? 0;
    if (input.quantity > available) {
      notify(`Insufficient stock: only ${available} units available in this warehouse.`, "error");
      return false;
    }

    const num = 305 + issues.length;
    const issue: StockIssue = {
      ...input,
      id: `iss-${Date.now()}`,
      issueNumber: `ISS-${num}`,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    setIssues((prev) => [issue, ...prev]);
    adjustWarehouseStock(issue.productId, issue.warehouseId, -issue.quantity);

    const wh = warehouses.find((w) => w.id === issue.warehouseId);
    pushLedger({
      refNumber: issue.issueNumber,
      type: "Stock Issue",
      warehouseLabel: wh?.code ?? issue.warehouseId,
      productSku: prod?.sku ?? issue.productId,
      productName: prod?.name ?? "Product",
      quantityChange: -issue.quantity,
      actor: issue.issuedBy,
      notes: `Issued to ${issue.department} (${issue.workOrder})`
    });

    pushActivity({
      type: "issue",
      title: `Stock Issue ${issue.issueNumber} dispatched`,
      detail: `${issue.quantity} units of ${prod?.sku ?? "SKU"} to ${issue.department}.`
    });
    notify(`Stock Issue ${issue.issueNumber} recorded.`);
    return true;
  };

  const createSalesOrder = (
    input: Omit<SalesOrder, "id" | "orderNumber" | "date">
  ): boolean => {
    const prod = products.find((p) => p.id === input.productId);
    const available = prod?.stockByWarehouse[input.warehouseId] ?? 0;
    if (input.quantity > available) {
      notify(`Insufficient stock: only ${available} units available in this warehouse.`, "error");
      return false;
    }

    const num = 906 + salesOrders.length;
    const order: SalesOrder = {
      ...input,
      id: `so-${Date.now()}`,
      orderNumber: `SO-2026-${num}`,
      date: new Date().toISOString().slice(0, 10)
    };

    setSalesOrders((prev) => [order, ...prev]);
    adjustWarehouseStock(order.productId, order.warehouseId, -order.quantity);

    const wh = warehouses.find((w) => w.id === order.warehouseId);
    pushLedger({
      refNumber: order.orderNumber,
      type: "Stock Issue",
      warehouseLabel: wh?.code ?? order.warehouseId,
      productSku: prod?.sku ?? order.productId,
      productName: prod?.name ?? "Product",
      quantityChange: -order.quantity,
      actor: user.name,
      notes: `Sales Order to ${order.customerName}`
    });

    pushActivity({
      type: "issue",
      title: `Sales Order ${order.orderNumber} fulfilled`,
      detail: `${order.quantity} units of ${prod?.sku ?? "SKU"} sold to ${order.customerName}.`
    });
    notify(`Sales Order ${order.orderNumber} recorded & stock deducted.`);
    return true;
  };

  const createCycleCount = (
    input: Omit<CycleCountSession, "id" | "countNumber" | "reconciled">
  ) => {
    const num = 21 + cycleCounts.length;
    const session: CycleCountSession = {
      ...input,
      id: `cc-${Date.now()}`,
      countNumber: `CC-2026-${num}`,
      reconciled: false
    };
    setCycleCounts((prev) => [session, ...prev]);
    pushActivity({
      type: "cycle-count",
      title: `Cycle Count ${session.countNumber} scheduled`,
      detail: `${session.zone} assigned to ${session.assignee}.`
    });
    notify(`Cycle count ${session.countNumber} created.`);
  };

  const updateCycleCountLine = (
    sessionId: string,
    productId: string,
    countedQty: number | null
  ) => {
    setCycleCounts((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        return {
          ...session,
          status: session.status === "Scheduled" ? "In Progress" : session.status,
          lines: session.lines.map((line) =>
            line.productId === productId ? { ...line, countedQty } : line
          )
        };
      })
    );
  };

  const completeCycleCount = (sessionId: string, reconcileStock: boolean) => {
    const target = cycleCounts.find((c) => c.id === sessionId);
    if (!target) return;

    const wh = warehouses.find((w) => w.id === target.warehouseId);

    if (reconcileStock && !target.reconciled) {
      target.lines.forEach((line) => {
        const finalCount = line.countedQty ?? line.systemQty;
        const variance = finalCount - line.systemQty;
        if (variance !== 0) {
          adjustWarehouseStock(line.productId, target.warehouseId, variance);
          const prod = products.find((p) => p.id === line.productId);
          pushLedger({
            refNumber: target.countNumber,
            type: "Cycle Reconciliation",
            warehouseLabel: wh?.code ?? target.warehouseId,
            productSku: prod?.sku ?? line.productId,
            productName: prod?.name ?? "Product",
            quantityChange: variance,
            actor: target.assignee,
            notes: `Cycle count reconciliation in ${target.zone}`
          });
        }
      });
    }

    setCycleCounts((prev) =>
      prev.map((c) =>
        c.id === sessionId
          ? {
              ...c,
              status: "Completed",
              reconciled: reconcileStock ? true : c.reconciled,
              lines: c.lines.map((l) => ({
                ...l,
                countedQty: l.countedQty ?? l.systemQty
              }))
            }
          : c
      )
    );

    pushActivity({
      type: "cycle-count",
      title: `${target.countNumber} completed`,
      detail: reconcileStock ? "Stock variances reconciled." : "Completed without stock override."
    });
    notify(`${target.countNumber} marked completed.`);
  };

  const inviteTeamMember = (
    input: Omit<TeamMember, "id" | "lastActive" | "status">
  ) => {
    const newMember: TeamMember = {
      ...input,
      id: `usr-${Date.now()}`,
      status: "Invited",
      lastActive: "Invite sent"
    };
    setTeamMembers((prev) => [newMember, ...prev]);
    notify(`Invitation sent to ${newMember.email}`);
  };

  const updateTeamMember = (id: string, patch: Partial<TeamMember>) => {
    setTeamMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    notify("User permissions updated.");
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    notify("Workspace settings saved.");
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSuppliers(INITIAL_SUPPLIERS);
    setWarehouses(INITIAL_WAREHOUSES);
    setProducts(INITIAL_PRODUCTS);
    setReceipts(INITIAL_RECEIPTS);
    setTransfers(INITIAL_TRANSFERS);
    setAdjustments(INITIAL_ADJUSTMENTS);
    setIssues(INITIAL_ISSUES);
    setSalesOrders(INITIAL_SALES);
    setCycleCounts(INITIAL_CYCLE_COUNTS);
    setLedger(INITIAL_LEDGER);
    setTeamMembers(INITIAL_TEAM);
    setSettings(INITIAL_SETTINGS);
    setActivity(INITIAL_ACTIVITY);
    setActiveWarehouseFilter("all");
    setGlobalSearch("");
    notify("All sample data restored to default state.");
  };

  return (
    <InventoryContext.Provider
      value={{
        isAuthenticated,
        user,
        activeScreen,
        setActiveScreen,
        globalSearch,
        setGlobalSearch,
        activeWarehouseFilter,
        setActiveWarehouseFilter,
        suppliers,
        warehouses,
        products,
        receipts,
        transfers,
        adjustments,
        issues,
        salesOrders,
        cycleCounts,
        ledger,
        teamMembers,
        settings,
        activity,
        toasts,
        login,
        logout,
        notify,
        addProduct,
        updateProduct,
        deleteProduct,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addWarehouse,
        updateWarehouse,
        addReceipt,
        markReceiptReceived,
        createTransfer,
        advanceTransferStatus,
        createAdjustment,
        createStockIssue,
        createSalesOrder,
        createCycleCount,
        updateCycleCountLine,
        completeCycleCount,
        inviteTeamMember,
        updateTeamMember,
        updateSettings,
        resetDemoData
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error("useInventory must be used within InventoryProvider");
  return ctx;
}
