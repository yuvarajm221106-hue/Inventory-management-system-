import { Product } from "../types/inventory";

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1000 ? 0 : 2
  }).format(value);
}

export function formatCurrencyExact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function getTotalStock(product: Product): number {
  return Object.values(product.stockByWarehouse).reduce((sum, qty) => sum + qty, 0);
}

export function computeProductStatus(
  stockByWarehouse: Record<string, number>,
  reorderPoint: number,
  currentStatus?: Product["status"]
): Product["status"] {
  if (currentStatus === "Discontinued") return "Discontinued";
  const total = Object.values(stockByWarehouse).reduce((sum, qty) => sum + qty, 0);
  if (total <= 0) return "Out of Stock";
  if (total <= reorderPoint) return "Low Stock";
  return "Active";
}
