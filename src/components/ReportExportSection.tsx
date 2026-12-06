import { Check, Copy, Download } from "lucide-react";

interface ReportExportSectionProps {
  menuName: string;
  copiedSummary: boolean;
  downloadedReport: boolean;
  onCopySummary: () => void;
  onDownloadReport: () => void;
}

export function ReportExportSection({
  menuName,
  copiedSummary,
  downloadedReport,
  onCopySummary,
  onDownloadReport,
}: ReportExportSectionProps) {
  return (
    <section className="bg-white border border-[#E8DFD5] rounded-xl px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h3 className="text-sm font-semibold text-[#2C1A12]">
          Simpan Rincian Modal & Saran AI
        </h3>
        <p className="text-xs text-[#7D6759] mt-0.5">
          Salin teks ringkasan atau unduh berkas laporan untuk arsip{" "}
          <span className="font-medium text-[#5C4538]">{menuName}</span>.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onCopySummary}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#5C4538] bg-white border border-[#D9CCB9] hover:bg-[#FAF5EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
              <span>Salin Ringkasan</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onDownloadReport}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2C1A12] hover:bg-[#3E251A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {downloadedReport ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Laporan Diunduh</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unduh Laporan</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
