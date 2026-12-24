import React, { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Box,
  Cpu,
  Edit3,
  Eye,
  Factory,
  HardHat,
  Package,
  Plus,
  Printer,
  Search,
  Trash2
} from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { Product } from "../types/inventory";
import { formatCurrencyExact, formatNumber, getTotalStock } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";
import { BarcodeGraphic } from "../components/ui/BarcodeGraphic";

const CATEGORIES: Product["category"][] = [
  "Electronics",
  "Industrial",
  "Packaging",
  "Peripherals",
  "Safety Gear"
];

function CategoryIcon({ category }: { category: Product["category"] }) {
  switch (category) {
    case "Electronics":
      return <Cpu className="w-4 h-4 text-[#2563EB]" />;
    case "Industrial":
      return <Factory className="w-4 h-4 text-[#0F172A]" />;
    case "Packaging":
      return <Box className="w-4 h-4 text-sky-600" />;
    case "Peripherals":
      return <Printer className="w-4 h-4 text-indigo-600" />;
    case "Safety Gear":
      return <HardHat className="w-4 h-4 text-[#16A34A]" />;
  }
}

export const ProductsPage: React.FC = () => {
  const {
    products,
    warehouses,
    suppliers,
    globalSearch,
    activeWarehouseFilter,
    addProduct,
    updateProduct,
    deleteProduct,
    addReceipt,
    createSalesOrder
  } = useInventory();

  const [localSearch, setLocalSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formError, setFormError] = useState("");
  const [stockMoveTarget, setStockMoveTarget] = useState<{
    product: Product;
    mode: "in" | "out";
  } | null>(null);
  const [moveWh, setMoveWh] = useState(warehouses[0]?.id ?? "wh-sea");
  const [moveQty, setMoveQty] = useState("10");
  const [moveParty, setMoveParty] = useState("");

  const [formState, setFormState] = useState({
    sku: "",
    barcode: "",
    barcodeFormat: "EAN-13" as Product["barcodeFormat"],
    name: "",
    description: "",
    category: "Electronics" as Product["category"],
    supplier: suppliers[0]?.name ?? "Kestrel Hardware Co.",
    unitCost: "50",
    sellingPrice: "95",
    reorderPoint: "100",
    binLocation: "A1-R01-B1",
    initialWarehouseId: warehouses[0]?.id ?? "wh-sea",
    initialQty: "100"
  });

  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!effectiveQuery) return true;
      return (
        p.name.toLowerCase().includes(effectiveQuery) ||
        p.sku.toLowerCase().includes(effectiveQuery) ||
        p.supplier.toLowerCase().includes(effectiveQuery) ||
        p.barcode.toLowerCase().includes(effectiveQuery)
      );
    });
  }, [products, categoryFilter, statusFilter, effectiveQuery]);

  const openStockMove = (product: Product, mode: "in" | "out") => {
    setStockMoveTarget({ product, mode });
    setMoveWh(warehouses[0]?.id ?? "wh-sea");
    setMoveQty("10");
    setMoveParty(mode === "in" ? product.supplier : "Direct Sales Customer");
  };

  const handleStockMoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockMoveTarget) return;
    const qty = Math.max(1, Number(moveQty) || 1);
    const today = new Date().toISOString().slice(0, 10);

    if (stockMoveTarget.mode === "in") {
      addReceipt({
        poNumber: `PO-${Math.floor(88500 + Math.random() * 900)}`,
        supplier: moveParty.trim() || stockMoveTarget.product.supplier,
        warehouseId: moveWh,
        expectedDate: today,
        receivedDate: today,
        status: "Received",
        items: [
          {
            productId: stockMoveTarget.product.id,
            orderedQty: qty,
            receivedQty: qty,
            unitCost: stockMoveTarget.product.unitCost
          }
        ],
        notes: `Quick Stock-In for ${stockMoveTarget.product.sku}`
      });
      setStockMoveTarget(null);
    } else {
      const ok = createSalesOrder({
        customerName: moveParty.trim() || "Walk-in / Direct Order",
        warehouseId: moveWh,
        productId: stockMoveTarget.product.id,
        quantity: qty,
        unitPrice: stockMoveTarget.product.sellingPrice,
        status: "Fulfilled",
        notes: `Quick Stock-Out sale for ${stockMoveTarget.product.sku}`
      });
      if (ok) setStockMoveTarget(null);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormError("");
    setFormState({
      sku: `SF-NW-${1050 + products.length}`,
      barcode: `89012400${10500 + products.length}`,
      barcodeFormat: "EAN-13",
      name: "",
      description: "",
      category: "Electronics",
      supplier: suppliers[0]?.name ?? "Kestrel Hardware Co.",
      unitCost: "75",
      sellingPrice: "139",
      reorderPoint: "80",
      binLocation: "A4-R02-B1",
      initialWarehouseId: warehouses[0]?.id ?? "wh-sea",
      initialQty: "120"
    });
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormError("");
    setFormState({
      sku: product.sku,
      barcode: product.barcode,
      barcodeFormat: product.barcodeFormat,
      name: product.name,
      description: product.description,
      category: product.category,
      supplier: product.supplier,
      unitCost: String(product.unitCost),
      sellingPrice: String(product.sellingPrice),
      reorderPoint: String(product.reorderPoint),
      binLocation: product.binLocation,
      initialWarehouseId: warehouses[0]?.id ?? "wh-sea",
      initialQty: "0"
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.sku.trim()) {
      setFormError("Product name and SKU identifier are required.");
      return;
    }
    if (Number(formState.sellingPrice) < Number(formState.unitCost)) {
      setFormError("Selling price cannot be lower than unit cost.");
      return;
    }
    setFormError("");

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        sku: formState.sku.trim(),
        barcode: formState.barcode.trim(),
        barcodeFormat: formState.barcodeFormat,
        name: formState.name.trim(),
        description: formState.description.trim(),
        category: formState.category,
        supplier: formState.supplier.trim(),
        unitCost: Math.max(0, Number(formState.unitCost) || 0),
        sellingPrice: Math.max(0, Number(formState.sellingPrice) || 0),
        reorderPoint: Math.max(0, Number(formState.reorderPoint) || 0),
        binLocation: formState.binLocation.trim()
      });
    } else {
      const stockMap: Record<string, number> = {};
      warehouses.forEach((w) => {
        stockMap[w.id] =
          w.id === formState.initialWarehouseId
            ? Math.max(0, Number(formState.initialQty) || 0)
            : 0;
      });
      addProduct({
        sku: formState.sku.trim(),
        barcode: formState.barcode.trim(),
        barcodeFormat: formState.barcodeFormat,
        name: formState.name.trim(),
        description:
          formState.description.trim() || "Enterprise inventory catalog item.",
        category: formState.category,
        supplier: formState.supplier.trim(),
        unitCost: Math.max(0, Number(formState.unitCost) || 0),
        sellingPrice: Math.max(0, Number(formState.sellingPrice) || 0),
        reorderPoint: Math.max(0, Number(formState.reorderPoint) || 0),
        binLocation: formState.binLocation.trim(),
        stockByWarehouse: stockMap
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Catalog"
        title="Product Management"
        description="Manage master SKUs, category icons, barcode identifiers, pricing, and warehouse stock levels."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreateModal}>
            Add Product
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              aria-label="Filter products"
              placeholder="Search by product, SKU, barcode, or supplier..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Package className="w-6 h-6" />}
            title="No matching products found"
            description="Try adjusting your search query or category filter, or add a new SKU to the catalog."
            actionLabel="Add Product"
            onAction={openCreateModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">SKU &amp; Barcode</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Cost / Retail</th>
                  <th className="py-3 px-4 text-right">Stock Qty</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((product) => {
                  const qty =
                    activeWarehouseFilter === "all"
                      ? getTotalStock(product)
                      : product.stockByWarehouse[activeWarehouseFilter] ?? 0;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/70 flex items-center justify-center shrink-0">
                            <CategoryIcon category={product.category} />
                          </div>
                          <div>
                            <div className="font-semibold text-[#0F172A]">{product.name}</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {product.supplier} · Bin {product.binLocation}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs font-semibold text-slate-800">
                          {product.sku}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400 mt-0.5">
                          {product.barcodeFormat}: {product.barcode}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 text-xs font-medium">
                        {product.category}
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs">
                        <div className="font-semibold text-slate-900">
                          {formatCurrencyExact(product.unitCost)}
                        </div>
                        <div className="text-slate-400">
                          Retail {formatCurrencyExact(product.sellingPrice)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-bold text-[#0F172A]">{formatNumber(qty)}</div>
                        <div className="text-[11px] text-slate-400">
                          Min {product.reorderPoint}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={statusToTone(product.status)} dot>
                          {product.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openStockMove(product, "in")}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#16A34A] hover:bg-emerald-50"
                            title="Quick Stock In"
                            aria-label={`Stock in ${product.name}`}
                          >
                            <ArrowDownToLine className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openStockMove(product, "out")}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#F59E0B] hover:bg-amber-50"
                            title="Quick Stock Out (Sale)"
                            aria-label={`Stock out ${product.name}`}
                          >
                            <ArrowUpFromLine className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewProduct(product)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0F172A] hover:bg-slate-100"
                            title="View product details"
                            aria-label={`View ${product.name}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50"
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(product.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50"
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* View Product Detail Modal */}
      <Modal
        open={Boolean(viewProduct)}
        onClose={() => setViewProduct(null)}
        title={viewProduct?.name ?? "Product Details"}
        subtitle={viewProduct ? `${viewProduct.sku} · ${viewProduct.category}` : undefined}
        maxWidthClass="max-w-xl"
      >
        {viewProduct && (
          <div className="space-y-5">
            <p className="text-sm text-slate-600 leading-relaxed">
              {viewProduct.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 text-xs">
              <div>
                <div className="text-slate-500">Total Stock</div>
                <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {formatNumber(getTotalStock(viewProduct))}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Unit Cost</div>
                <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {formatCurrencyExact(viewProduct.unitCost)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Selling Price</div>
                <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {formatCurrencyExact(viewProduct.sellingPrice)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Reorder Point</div>
                <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {viewProduct.reorderPoint}
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Stock by Warehouse
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {warehouses.map((wh) => (
                  <div
                    key={wh.id}
                    className="px-4 py-2.5 flex items-center justify-between text-xs bg-white"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">{wh.name}</span>
                      <span className="font-mono text-slate-400 ml-2">{wh.code}</span>
                    </div>
                    <span className="font-bold text-[#0F172A]">
                      {formatNumber(viewProduct.stockByWarehouse[wh.id] ?? 0)} units
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
              <div className="text-xs">
                <div className="font-semibold text-slate-700">Barcode Format</div>
                <div className="text-slate-500 mt-0.5">
                  {viewProduct.barcodeFormat} · Bin {viewProduct.binLocation}
                </div>
              </div>
              <BarcodeGraphic value={viewProduct.barcode} height={38} />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" onClick={() => setViewProduct(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const target = viewProduct;
                  setViewProduct(null);
                  openEditModal(target);
                }}
              >
                Edit Product
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? `Edit ${editingProduct.sku}` : "Create New Product"}
        subtitle="Configure SKU metadata, supplier, pricing, and reorder thresholds."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="e.g., Industrial Thermal Printer X2"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                placeholder="Specifications, dimensions, or handling notes..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU</label>
              <input
                type="text"
                required
                value={formState.sku}
                onChange={(e) => setFormState({ ...formState, sku: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Barcode
              </label>
              <input
                type="text"
                required
                value={formState.barcode}
                onChange={(e) => setFormState({ ...formState, barcode: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={formState.category}
                onChange={(e) =>
                  setFormState({ ...formState, category: e.target.value as Product["category"] })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supplier
              </label>
              <select
                value={formState.supplier}
                onChange={(e) => setFormState({ ...formState, supplier: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Cost ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formState.unitCost}
                onChange={(e) => setFormState({ ...formState, unitCost: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Selling Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formState.sellingPrice}
                onChange={(e) => setFormState({ ...formState, sellingPrice: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reorder Point
              </label>
              <input
                type="number"
                min="0"
                value={formState.reorderPoint}
                onChange={(e) => setFormState({ ...formState, reorderPoint: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bin Location
              </label>
              <input
                type="text"
                value={formState.binLocation}
                onChange={(e) => setFormState({ ...formState, binLocation: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            {!editingProduct && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initial Warehouse
                  </label>
                  <select
                    value={formState.initialWarehouseId}
                    onChange={(e) =>
                      setFormState({ ...formState, initialWarehouseId: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.code} — {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Opening Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formState.initialQty}
                    onChange={(e) => setFormState({ ...formState, initialQty: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </>
            )}
          </div>

          {formError && (
            <div role="alert" className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/25 text-xs font-medium text-[#DC2626]">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingProduct ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Stock In / Stock Out Modal */}
      <Modal
        open={Boolean(stockMoveTarget)}
        onClose={() => setStockMoveTarget(null)}
        title={stockMoveTarget?.mode === "in" ? "Quick Stock In (Receive)" : "Quick Stock Out (Sale / Dispatch)"}
        subtitle={
          stockMoveTarget
            ? `${stockMoveTarget.product.name} (${stockMoveTarget.product.sku})`
            : undefined
        }
      >
        {stockMoveTarget && (
          <form onSubmit={handleStockMoveSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Warehouse
                </label>
                <select
                  value={moveWh}
                  onChange={(e) => setMoveWh(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.code} — {w.city} (On hand: {stockMoveTarget.product.stockByWarehouse[w.id] ?? 0})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={moveQty}
                  onChange={(e) => setMoveQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {stockMoveTarget.mode === "in" ? "Supplier" : "Customer / Recipient"}
              </label>
              <input
                type="text"
                required
                value={moveParty}
                onChange={(e) => setMoveParty(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                {stockMoveTarget.mode === "in" ? "Receipt Cost:" : "Sale Revenue:"}{" "}
                <strong className="text-[#0F172A]">
                  {formatCurrencyExact(
                    (Number(moveQty) || 0) *
                      (stockMoveTarget.mode === "in"
                        ? stockMoveTarget.product.unitCost
                        : stockMoveTarget.product.sellingPrice)
                  )}
                </strong>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setStockMoveTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  {stockMoveTarget.mode === "in" ? "Confirm Stock In" : "Confirm Stock Out"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
