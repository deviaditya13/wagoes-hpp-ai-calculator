export function formatRupiah(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  if (safe < 0) {
    return `-Rp ${Math.abs(safe).toLocaleString("id-ID")}`;
  }
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(1)}%`;
}

export function roundToNearest500(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.ceil(value / 500) * 500;
}

export function calculateSuggestedPriceFromMargin(
  hpp: number,
  targetMarginPercent: number
): number {
  if (hpp <= 0) return 0;
  const marginRatio = Math.min(Math.max(targetMarginPercent, 5), 90) / 100;
  const rawPrice = hpp / (1 - marginRatio);
  return roundToNearest500(rawPrice);
}

export function getFoodCostStatus(foodCostPercent: number): {
  label: string;
  tone: "healthy" | "warning" | "critical";
  description: string;
} {
  if (foodCostPercent <= 0) {
    return {
      label: "Belum dihitung",
      tone: "warning",
      description:
        "Tambahkan bahan baku dan harga jual untuk mengevaluasi rasio modal.",
    };
  }
  if (foodCostPercent <= 35) {
    return {
      label: "Sehat (Ideal)",
      tone: "healthy",
      description:
        "Rasio bahan baku berada di rentang ideal kedai kopi (maks. 35%).",
    };
  }
  if (foodCostPercent <= 45) {
    return {
      label: "Waspada (Tipis)",
      tone: "warning",
      description:
        "Margin mulai tertekan biaya sewa, listrik, dan gaji barista.",
    };
  }
  return {
    label: "Terlalu Tinggi",
    tone: "critical",
    description:
      "Biaya bahan di atas 45% harga jual. Pertimbangkan naikkan harga atau optimalkan takaran.",
  };
}
