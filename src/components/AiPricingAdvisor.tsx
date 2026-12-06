import { Check, Lightbulb, RefreshCw, TrendingUp } from "lucide-react";
import { AiPricingAdvice } from "../types/hpp";
import { formatPercent, formatRupiah } from "../utils/format";

interface AiPricingAdvisorProps {
  drinkName: string;
  totalHpp: number;
  currentSellingPrice: number;
  ingredientCount: number;
  advice: AiPricingAdvice | null;
  isLoading: boolean;
  error: string | null;
  onRequestAdvice: () => void;
  onApplyRecommendedPrice: (price: number) => void;
}

export function AiPricingAdvisor({
  drinkName,
  totalHpp,
  currentSellingPrice,
  ingredientCount,
  advice,
  isLoading,
  error,
  onRequestAdvice,
  onApplyRecommendedPrice,
}: AiPricingAdvisorProps) {
  const canRequest = ingredientCount > 0 && totalHpp > 0 && !isLoading;
  const isApplied =
    advice !== null && currentSellingPrice === advice.recommendedPrice;

  return (
    <section
      id="saran-ai"
      className="bg-white border border-[#E8DFD5] rounded-xl overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-5 border-b border-[#E8DFD5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#2C1A12] tracking-tight">
            03. Rekomendasi Harga & Ide Promo AI
          </h2>
          <p className="text-sm text-[#7D6759] mt-0.5">
            Analisis Gemini berdasarkan komposisi modal{" "}
            <span className="font-medium text-[#2C1A12]">{drinkName}</span> (HPP{" "}
            <span className="font-mono tabular-nums font-medium text-[#2C1A12]">
              {formatRupiah(totalHpp)}
            </span>
            ).
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestAdvice}
          disabled={!canRequest}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9A4D1E] hover:bg-[#7C3B14] disabled:bg-[#E8DFD5] disabled:text-[#7D6759] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed self-start sm:self-auto"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Menganalisis HPP...</span>
            </>
          ) : (
            <>
              <Lightbulb className="w-4 h-4" aria-hidden="true" />
              <span>{advice ? "Minta Saran AI Lagi" : "Minta Saran AI"}</span>
            </>
          )}
        </button>
      </div>

      {/* Loading Skeleton State */}
      {isLoading && (
        <div className="p-5 sm:p-6 space-y-6" aria-busy="true" aria-live="polite">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="h-3.5 w-36 bg-[#EFE6DA] rounded animate-pulse" />
              <div className="h-9 w-44 bg-[#EFE6DA] rounded animate-pulse" />
              <div className="h-3.5 w-56 bg-[#F5EFE6] rounded animate-pulse" />
            </div>
            <div className="lg:col-span-7 space-y-2.5">
              <div className="h-3.5 w-full bg-[#F5EFE6] rounded animate-pulse" />
              <div className="h-3.5 w-11/12 bg-[#F5EFE6] rounded animate-pulse" />
              <div className="h-3.5 w-4/5 bg-[#F5EFE6] rounded animate-pulse" />
            </div>
          </div>
          <div className="pt-6 border-t border-[#E8DFD5] grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="h-4 w-48 bg-[#EFE6DA] rounded animate-pulse" />
              <div className="h-3.5 w-full bg-[#F5EFE6] rounded animate-pulse" />
              <div className="h-3.5 w-3/4 bg-[#F5EFE6] rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-48 bg-[#EFE6DA] rounded animate-pulse" />
              <div className="h-3.5 w-full bg-[#F5EFE6] rounded animate-pulse" />
              <div className="h-3.5 w-3/4 bg-[#F5EFE6] rounded animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="p-5 sm:p-6 bg-red-50/70">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-red-900">
                Gagal Memuat Saran AI
              </p>
              <p className="text-xs text-red-800 mt-1">{error}</p>
            </div>
            <button
              type="button"
              onClick={onRequestAdvice}
              disabled={!canRequest}
              className="px-4 py-2 text-xs font-medium text-red-900 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}

      {/* Idle State */}
      {!isLoading && !error && !advice && (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#2C1A12]">
            Belum ada rekomendasi AI untuk menu ini
          </p>
          <p className="text-xs text-[#7D6759] mt-1 max-w-lg mx-auto">
            Klik tombol{" "}
            <strong className="text-[#2C1A12]">Minta Saran AI</strong> di atas
            untuk mendapatkan rekomendasi harga jual ideal di pasar Indonesia
            beserta 2 ide promo singkat yang menjaga margin keuntungan.
          </p>
        </div>
      )}

      {/* Result State */}
      {!isLoading && !error && advice && (
        <div>
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <div className="text-xs font-medium text-[#7D6759]">
                Rekomendasi Harga Jual Ideal
              </div>
              <div className="mt-1.5 flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#2C1A12]">
                  {formatRupiah(advice.recommendedPrice)}
                </span>
                <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                  Margin {formatPercent(advice.estimatedGrossMarginPercent)}
                </span>
              </div>
              <div className="mt-2 text-xs text-[#7D6759] tabular-nums">
                Rentang kompetitif: {formatRupiah(advice.minSafePrice)} –{" "}
                {formatRupiah(advice.maxCompetitivePrice)}
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    onApplyRecommendedPrice(advice.recommendedPrice)
                  }
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isApplied
                      ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                      : "bg-[#2C1A12] text-white border-[#2C1A12] hover:bg-[#3E251A]"
                  }`}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Harga Sudah Diterapkan</span>
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Terapkan ke Simulasi</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="text-xs font-medium text-[#7D6759] mb-1.5">
                Pertimbangan Harga & Daya Saing
              </div>
              <p className="text-sm leading-relaxed text-[#5C4538]">
                {advice.pricingRationale}
              </p>
            </div>
          </div>

          {/* 2 Ide Promo Singkat */}
          <div className="border-t border-[#E8DFD5] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E8DFD5] bg-[#FAF5EE]">
            {advice.promos.slice(0, 2).map((promo, index) => (
              <div key={promo.title + index} className="p-5 sm:p-6">
                <div className="text-xs font-semibold text-[#9A4D1E] mb-1">
                  0{index + 1}. Ide Promo Singkat
                </div>
                <h3 className="text-base font-semibold text-[#2C1A12]">
                  {promo.title}
                </h3>
                <p className="text-sm text-[#5C4538] mt-1.5 leading-relaxed">
                  {promo.description}
                </p>
                <div className="mt-3 text-xs text-[#7D6759]">
                  Dampak Margin:{" "}
                  <span className="font-medium text-[#2C1A12]">
                    {promo.marginImpact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
