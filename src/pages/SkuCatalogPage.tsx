import React, { useMemo, useState } from "react";
import { Copy, Printer, QrCode, ScanLine, Search } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { Product } from "../types/inventory";
import { formatCurrencyExact, getTotalStock } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { BarcodeGraphic } from "../components/ui/BarcodeGraphic";
import { Modal } from "../components/ui/Modal";

export const SkuCatalogPage: React.FC = () => {
  const { products, globalSearch, notify } = useInventory();
  const [scanInput, setScanInput] = useState("");
  const [formatFilter, setFormatFilter] = useState("all");
  const [labelTarget, setLabelTarget] = useState<Product | null>(null);

  const query = (scanInput || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (formatFilter !== "all" && p.barcodeFormat !== formatFilter) return false;
      if (!query) return true;
      return (
        p.sku.toLowerCase().includes(query) ||
        p.barcode.toLowerCase().includes(query) ||
        p.name.toLowerCase().includes(query)
      );
    });
  }, [products, formatFilter, query]);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    notify(`Copied ${text} to clipboard.`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Identification"
        title="SKU & Barcode Catalog"
        description="Look up scannable EAN-13, UPC-A, and CODE-128 identifiers and generate bin labels."
        actions={
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-white border border-slate-200 px-3 py-2 rounded-lg">
            <QrCode className="w-4 h-4 text-blue-600" />
            {products.length} Active Barcodes
          </div>
        }
      />

      {/* Scanner Search Bar */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <ScanLine className="w-4 h-4 text-blue-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Scan or type barcode / SKU (e.g., 8901240010427 or SF-EL-1042)..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
            />
          </div>
          <div className="flex items-center gap-2">
            {(["all", "EAN-13", "UPC-A", "CODE-128"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  formatFilter === fmt
                    ? "bg-navy-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {fmt === "all" ? "All Formats" : fmt}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800">No matching SKU or barcode</p>
          <p className="text-xs text-slate-500 mt-1">Try clearing the scanner search filter.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((product) => (
            <Card key={product.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                    {product.barcodeFormat}
                  </span>
                  <Badge tone={statusToTone(product.status)} dot>
                    {getTotalStock(product)} units
                  </Badge>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mt-3">{product.name}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span className="font-mono font-semibold text-slate-700">{product.sku}</span>
                  <span>·</span>
                  <span>Bin {product.binLocation}</span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 flex justify-center">
                <BarcodeGraphic value={product.barcode} height={42} />
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-700">
                  {formatCurrencyExact(product.sellingPrice)}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                    onClick={() => handleCopy(product.barcode)}
                  >
                    Copy
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Printer className="w-3.5 h-3.5" />}
                    onClick={() => setLabelTarget(product)}
                  >
                    Label
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(labelTarget)}
        onClose={() => setLabelTarget(null)}
        title="Printable Bin & Product Label"
        subtitle="Preview thermal label output before printing."
      >
        {labelTarget && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 bg-white text-center space-y-2">
              <div className="text-xs uppercase tracking-widest font-bold text-navy-900">
                StockFlow Fulfillment Label
              </div>
              <div className="text-base font-bold text-slate-900">{labelTarget.name}</div>
              <div className="text-xs font-mono text-slate-600">
                SKU: {labelTarget.sku} | BIN: {labelTarget.binLocation}
              </div>
              <div className="pt-2 flex justify-center">
                <BarcodeGraphic value={labelTarget.barcode} height={54} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setLabelTarget(null)}>
                Close
              </Button>
              <Button
                leftIcon={<Printer className="w-4 h-4" />}
                onClick={() => {
                  notify(`Sent label ${labelTarget.sku} to print queue.`);
                  setLabelTarget(null);
                }}
              >
                Print 4x2 Label
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
