import { Check, Copy } from "lucide-react";
import { CUP_SIZE_OPTIONS } from "../data/presets";
import { CoffeeMenu } from "../types/hpp";
import {
  formatPercent,
  formatRupiah,
  getFoodCostStatus,
} from "../utils/format";

interface MenuOverviewSectionProps {
  menu: CoffeeMenu;
  totalHpp: number;
  copiedSummary: boolean;
  onChangeName: (name: string) => void;
  onChangeCupSize: (cupSize: string) => void;
  onCopySummary: () => void;
}

export function MenuOverviewSection({
  menu,
  totalHpp,
  copiedSummary,
  onChangeName,
  onChangeCupSize,
  onCopySummary,
}: MenuOverviewSectionProps) {
  const grossProfitPerCup = menu.sellingPrice - totalHpp;
  const foodCostPercent =
    menu.sellingPrice > 0 && totalHpp > 0
      ? (totalHpp / menu.sellingPrice) * 100
      : 0;
  const foodCostEval = getFoodCostStatus(foodCostPercent);

  return (
    <section className="bg-white border border-[#E8DFD5] rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8DFD5]">
        <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-[1fr_210px] gap-4">
          <div>
            <label
              htmlFor="menu-name-input"
              className="block text-xs font-medium text-[#7D6759] mb-1"
            >
              Nama Minuman Kopi
            </label>
            <input
              id="menu-name-input"
              type="text"
              value={menu.name}
              onChange={(e) => onChangeName(e.target.value)}
              className="w-full text-xl sm:text-2xl font-bold tracking-tight text-[#2C1A12] bg-transparent border-b border-transparent hover:border-[#D9CCB9] focus:border-[#9A4D1E] focus:outline-none pb-0.5 text-balance"
            />
          </div>

          <div>
            <label
              htmlFor="cup-size-select"
              className="block text-xs font-medium text-[#7D6759] mb-1"
            >
              Ukuran Gelas / Kemasan
            </label>
            <select
              id="cup-size-select"
              value={menu.cupSize}
              onChange={(e) => onChangeCupSize(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-[#FAF5EE] border border-[#D9CCB9] rounded-lg text-[#2C1A12] focus:outline-none focus:border-[#9A4D1E]"
            >
              {CUP_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onCopySummary}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#5C4538] bg-white border border-[#D9CCB9] hover:bg-[#FAF5EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <Check
                  className="w-3.5 h-3.5 text-emerald-800"
                  aria-hidden="true"
                />
                <span>Ringkasan Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin Ringkasan HPP</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3-Column Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DFD5]">
        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-[#7D6759]">
            Total Modal per Gelas (HPP)
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#2C1A12]">
            {formatRupiah(totalHpp)}
          </div>
          <div className="mt-1.5 text-xs text-[#7D6759] tabular-nums">
            {menu.ingredients.length} bahan baku · {menu.cupSize}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-[#7D6759]">
            Harga Jual & Laba / Gelas
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#2C1A12]">
            {formatRupiah(menu.sellingPrice)}
          </div>
          <div
            className={`mt-1.5 text-xs font-medium tabular-nums ${
              grossProfitPerCup >= 0 ? "text-emerald-800" : "text-red-700"
            }`}
          >
            Laba kotor: {formatRupiah(grossProfitPerCup)} / gelas
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-[#7D6759]">
            Rasio Biaya Bahan (Food Cost)
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#2C1A12]">
              {formatPercent(foodCostPercent)}
            </span>
            <span
              className={`text-xs font-semibold ${
                foodCostEval.tone === "healthy"
                  ? "text-emerald-800"
                  : foodCostEval.tone === "warning"
                  ? "text-[#B45309]"
                  : "text-red-700"
              }`}
            >
              {foodCostEval.label}
            </span>
          </div>
          <div className="mt-1.5 text-xs text-[#7D6759]">
            Rekomendasi sehat bisnis kopi: maks. 35%
          </div>
        </div>
      </div>
    </section>
  );
}
