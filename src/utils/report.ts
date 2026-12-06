import { AiPricingAdvice, CoffeeMenu } from "../types/hpp";
import { formatPercent, formatRupiah, getFoodCostStatus } from "./format";

export function buildSummaryReportText(
  menu: CoffeeMenu,
  totalHpp: number,
  advice?: AiPricingAdvice
): string {
  const grossProfitPerCup = menu.sellingPrice - totalHpp;
  const actualMarginPercent =
    menu.sellingPrice > 0 ? (grossProfitPerCup / menu.sellingPrice) * 100 : 0;
  const foodCostPercent =
    menu.sellingPrice > 0 && totalHpp > 0
      ? (totalHpp / menu.sellingPrice) * 100
      : 0;
  const foodCostEval = getFoodCostStatus(foodCostPercent);
  const monthlyGrossProfit =
    grossProfitPerCup * Math.max(0, menu.dailyCupEstimate) * 30;
  const dateLabel = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const lines: string[] = [
    `LAPORAN HPP & HARGA JUAL — WAGOESHPP`,
    `Tanggal: ${dateLabel}`,
    `==================================================`,
    `Menu          : ${menu.name}`,
    `Ukuran Gelas  : ${menu.cupSize}`,
    `Jumlah Bahan  : ${menu.ingredients.length} item`,
    ``,
    `RINCIAN BAHAN BAKU PER GELAS`,
    `--------------------------------------------------`,
    ...(menu.ingredients.length > 0
      ? menu.ingredients.map((item, idx) => {
          const share = totalHpp > 0 ? (item.costPerCup / totalHpp) * 100 : 0;
          return `${idx + 1}. ${item.name}\n   Harga Beli: ${formatRupiah(
            item.totalPurchasePrice
          )} | Biaya/Gelas: ${formatRupiah(item.costPerCup)} (${formatPercent(
            share
          )})`;
        })
      : [`(Belum ada bahan baku yang ditambahkan)`]),
    ``,
    `RINGKASAN MODAL & SIMULASI HARGA JUAL`,
    `--------------------------------------------------`,
    `Total Modal (HPP) / Gelas : ${formatRupiah(totalHpp)}`,
    `Harga Jual Simulasi       : ${formatRupiah(menu.sellingPrice)}`,
    `Laba Kotor / Gelas        : ${formatRupiah(grossProfitPerCup)}`,
    `Margin Kotor Aktual       : ${formatPercent(actualMarginPercent)}`,
    `Rasio Food Cost           : ${formatPercent(foodCostPercent)} (${
      foodCostEval.label
    })`,
    `Proyeksi Laba / Bulan     : ${formatRupiah(
      monthlyGrossProfit
    )} (asumsi ${menu.dailyCupEstimate} gelas/hari × 30 hari)`,
    ``,
    `REKOMENDASI HARGA & IDE PROMO AI`,
    `--------------------------------------------------`,
  ];

  if (advice) {
    lines.push(
      `Rekomendasi Harga Ideal : ${formatRupiah(
        advice.recommendedPrice
      )} (Margin ${formatPercent(advice.estimatedGrossMarginPercent)})`
    );
    lines.push(
      `Rentang Kompetitif      : ${formatRupiah(
        advice.minSafePrice
      )} – ${formatRupiah(advice.maxCompetitivePrice)}`
    );
    lines.push(`Pertimbangan Harga      : ${advice.pricingRationale}`);
    lines.push(``);
    advice.promos.slice(0, 2).forEach((promo, idx) => {
      lines.push(`Ide Promo ${idx + 1}: ${promo.title}`);
      lines.push(`  Mekanisme     : ${promo.description}`);
      lines.push(`  Dampak Margin : ${promo.marginImpact}`);
    });
  } else {
    lines.push(
      `Belum ada saran AI. Klik tombol "Minta Saran AI" terlebih dahulu untuk menyertakan rekomendasi harga & promo Gemini.`
    );
  }

  return lines.join("\n");
}

export function downloadReportFile(menuName: string, reportText: string): void {
  const slug = menuName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const filename = `laporan-hpp-${slug || "menu"}.txt`;

  const blob = new Blob([reportText], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
