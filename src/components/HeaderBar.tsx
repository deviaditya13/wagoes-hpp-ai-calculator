import { Plus } from "lucide-react";

interface HeaderBarProps {
  onCreateNewMenu: () => void;
}

export function HeaderBar({ onCreateNewMenu }: HeaderBarProps) {
  return (
    <header className="bg-white border-b border-[#E8DFD5] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
      <a
        href="#top"
        className="text-lg font-bold tracking-tight text-[#2C1A12] whitespace-nowrap shrink-0"
      >
        WagoesHPP
      </a>

      <nav
        aria-label="Navigasi utama"
        className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C4538]"
      >
        <a
          href="#kalkulator"
          className="hover:text-[#2C1A12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Kalkulator
        </a>
        <a
          href="#simulasi"
          className="hover:text-[#2C1A12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Simulasi Harga
        </a>
        <a
          href="#saran-ai"
          className="hover:text-[#2C1A12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Saran AI
        </a>
        <a
          href="#resep"
          className="hover:text-[#2C1A12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Resep Contoh
        </a>
      </nav>

      <div className="shrink-0">
        <button
          type="button"
          onClick={onCreateNewMenu}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2C1A12] hover:bg-[#3E251A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Menu Baru</span>
        </button>
      </div>
    </header>
  );
}
