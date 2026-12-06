import {
  calculateSuggestedPriceFromMargin,
  formatPercent,
  formatRupiah,
  getFoodCostStatus,
} from "../utils/format";
import { RupiahInput } from "./RupiahInput";

interface PricingSimulatorProps {
  totalHpp: number;
  sellingPrice: number;
  targetMarginPercent: number;
  dailyCupEstimate: number;
  onChangeSellingPrice: (price: number) => void;
  onChangeTargetMargin: (margin: number) => void;
  onChangeDailyEstimate: (cups: number) => void;
}

const MARGIN_PRESETS = [55, 60, 65, 70];

export function PricingSimulator({
  totalHpp,
  sellingPrice,
  targetMarginPercent,
  dailyCupEstimate,
  onChangeSellingPrice,
  onChangeTargetMargin,
  onChangeDailyEstimate,
}: PricingSimulatorProps) {
  const suggestedByTarget = calculateSuggestedPriceFromMargin(
    totalHpp,
    targetMarginPercent
  );
  const grossProfitPerCup = sellingPrice - totalHpp;
  const actualMarginPercent =
    sellingPrice > 0 ? (grossProfitPerCup / sellingPrice) * 100 : 0;
  const foodCostPercent =
    sellingPrice > 0 && totalHpp > 0 ? (totalHpp / sellingPrice) * 100 : 0;
  const monthlyGrossProfit =
    grossProfitPerCup * Math.max(0, dailyCupEstimate) * 30;

  const foodCostEval = getFoodCostStatus(foodCostPercent);
  const hppBarWidth =
    sellingPrice > 0
      ? Math.min(Math.max((totalHpp / sellingPrice) * 100, 0), 100)
      : 0;

  return (
    <section
      id="simulasi"
      className="bg-white border border-[#E8DFD5] rounded-xl overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-5 border-b border-[#E8DFD5] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#2C1A12] tracking-tight">
            02. Simulasi Harga Jual & Margin Laba
          </h2>
          <p className="text-sm text-[#7D6759] mt-0.5">
            Atur harga jual untuk melihat keuntungan per gelas dan rasio modal
            bahan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5EFE6] rounded-lg self-start lg:self-auto">
          {MARGIN_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                onChangeTargetMargin(preset);
                if (totalHpp > 0) {
                  onChangeSellingPrice(
                    calculateSuggestedPriceFromMargin(totalHpp, preset)
                  );
                }
              }}
              className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                targetMarginPercent === preset
                  ? "bg-white text-[#2C1A12] shadow-sm"
                  : "text-[#5C4538] hover:text-[#2C1A12]"
              }`}
            >
              Margin {preset}%
            </button>
          ))}
        </div>
      </div>

      {/* Controls Row */}
      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-[#E8DFD5]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label
              htmlFor="selling-price-input"
              className="text-xs font-medium text-[#5C4538]"
            >
              Harga Jual per Gelas
            </label>
            {suggestedByTarget > 0 && sellingPrice !== suggestedByTarget && (
              <button
                type="button"
                onClick={() => onChangeSellingPrice(suggestedByTarget)}
                className="text-xs font-medium text-[#9A4D1E] hover:text-[#7C3B14] underline underline-offset-2 cursor-pointer"
              >
                Pakai saran {formatRupiah(suggestedByTarget)}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <RupiahInput
              id="selling-price-input"
              value={sellingPrice === 0 ? "" : sellingPrice}
              onChange={(val) => onChangeSellingPrice(val === "" ? 0 : val)}
              placeholder="18.000"
              className="flex-1 min-w-0 font-semibold"
            />
            <button
              type="button"
              onClick={() =>
                onChangeSellingPrice(Math.max(0, sellingPrice - 500))
              }
              aria-label="Kurangi harga Rp 500"
              className="h-10 px-2.5 text-xs font-mono font-medium text-[#5C4538] bg-white border border-[#D9CCB9] hover:bg-[#FAF5EE] rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
            >
              -Rp 500
            </button>
            <button
              type="button"
              onClick={() => onChangeSellingPrice(sellingPrice + 500)}
              aria-label="Tambah harga Rp 500"
              className="h-10 px-2.5 text-xs font-mono font-medium text-[#5C4538] bg-white border border-[#D9CCB9] hover:bg-[#FAF5EE] rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
            >
              +Rp 500
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="target-margin-range"
              className="text-xs font-medium text-[#5C4538]"
            >
              Target Margin Kotor
            </label>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#2C1A12]">
              {targetMarginPercent}%
            </span>
          </div>
          <input
            id="target-margin-range"
            type="range"
            min="30"
            max="85"
            step="1"
            value={targetMarginPercent}
            onChange={(e) => onChangeTargetMargin(Number(e.target.value))}
            className="w-full h-2 mt-3 bg-[#E8DFD5] rounded-lg appearance-none cursor-pointer accent-[#9A4D1E]"
          />
          <div className="flex justify-between text-[11px] text-[#7D6759] mt-1.5 font-mono tabular-nums">
            <span>30%</span>
            <span>Saran: {formatRupiah(suggestedByTarget)}</span>
            <span>85%</span>
          </div>
        </div>

        <div>
          <label
            htmlFor="daily-cup-estimate"
            className="block text-xs font-medium text-[#5C4538] mb-1.5"
          >
            Estimasi Terjual per Hari (Gelas)
          </label>
          <input
            id="daily-cup-estimate"
            type="number"
            min="1"
            max="10000"
            value={dailyCupEstimate || ""}
            onChange={(e) =>
              onChangeDailyEstimate(Math.max(0, Number(e.target.value) || 0))
            }
            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] focus:outline-none focus:ring-2 focus:ring-[#9A4D1E]/20 focus:border-[#9A4D1E]"
          />
          <p className="text-xs text-[#7D6759] mt-1.5 tabular-nums">
            Setara {(dailyCupEstimate * 30).toLocaleString("id-ID")} gelas /
            bulan
          </p>
        </div>
      </div>

      {/* Breakdown Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DFD5] border-b border-[#E8DFD5]">
        <div className="p-5">
          <div className="text-xs text-[#7D6759]">Laba Kotor / Gelas</div>
          <div
            className={`mt-1 text-xl font-mono tabular-nums font-bold ${
              grossProfitPerCup >= 0 ? "text-[#2C1A12]" : "text-red-700"
            }`}
          >
            {formatRupiah(grossProfitPerCup)}
          </div>
          <div className="mt-1 text-xs text-[#7D6759]">
            {grossProfitPerCup >= 0
              ? "Untung kotor sebelum sewa"
              : "Rugi — di bawah HPP"}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#7D6759]">Margin Kotor Aktual</div>
          <div className="mt-1 text-xl font-mono tabular-nums font-bold text-[#2C1A12]">
            {formatPercent(actualMarginPercent)}
          </div>
          <div className="mt-1 text-xs text-[#7D6759] tabular-nums">
            Target menu: {targetMarginPercent}%
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#7D6759]">Rasio Modal (Food Cost)</div>
          <div className="mt-1 flex items-baseline gap-2 flex-wrap">
            <span className="text-xl font-mono tabular-nums font-bold text-[#2C1A12]">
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
          <div className="mt-1 text-xs text-[#7D6759]">
            Patokan ideal kedai kopi: 25%–35%
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#7D6759]">
            Proyeksi Laba Kotor / Bulan
          </div>
          <div
            className={`mt-1 text-xl font-mono tabular-nums font-bold ${
              monthlyGrossProfit >= 0 ? "text-emerald-800" : "text-red-700"
            }`}
          >
            {formatRupiah(monthlyGrossProfit)}
          </div>
          <div className="mt-1 text-xs text-[#7D6759] tabular-nums">
            Asumsi {dailyCupEstimate} gelas × 30 hari
          </div>
        </div>
      </div>

      {/* Proportion Bar */}
      <div className="px-5 sm:px-6 py-4 bg-[#FAF5EE]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4538] mb-2">
          <span className="font-medium text-[#2C1A12]">
            Struktur Harga Jual ({formatRupiah(sellingPrice)})
          </span>
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              Modal Bahan:{" "}
              <strong className="text-[#2C1A12]">
                {formatPercent(hppBarWidth)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#D9CCB9]">
              ·
            </span>
            <span>
              Laba Kotor:{" "}
              <strong className="text-emerald-800">
                {formatPercent(Math.max(0, 100 - hppBarWidth))}
              </strong>
            </span>
          </div>
        </div>
        <div className="w-full h-2.5 bg-emerald-700/90 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-[#3E251A] transition-all duration-200"
            style={{ width: `${hppBarWidth}%` }}
          />
        </div>
        <p className="text-xs text-[#7D6759] mt-2">{foodCostEval.description}</p>
      </div>
    </section>
  );
}
