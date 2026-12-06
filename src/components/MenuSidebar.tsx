import { RotateCcw, Trash2 } from "lucide-react";
import { CoffeeMenu } from "../types/hpp";
import { formatRupiah } from "../utils/format";

interface MenuSidebarProps {
  menus: CoffeeMenu[];
  activeMenuId: string;
  onSelectMenu: (id: string) => void;
  onDeleteMenu: (id: string) => void;
  onResetPresets: () => void;
}

export function MenuSidebar({
  menus,
  activeMenuId,
  onSelectMenu,
  onDeleteMenu,
  onResetPresets,
}: MenuSidebarProps) {
  return (
    <aside
      id="resep"
      className="bg-white border border-[#E8DFD5] rounded-xl overflow-hidden"
    >
      <div className="px-4 py-3.5 border-b border-[#E8DFD5] bg-[#FAF5EE] flex items-center justify-between">
        <h2 className="text-xs font-semibold text-[#5C4538]">
          Daftar Menu Kopi
        </h2>
        <span className="text-xs text-[#7D6759] tabular-nums">
          {menus.length} menu
        </span>
      </div>

      <div className="flex lg:block overflow-x-auto divide-x lg:divide-x-0 lg:divide-y divide-[#E8DFD5]">
        {menus.map((menu) => {
          const menuHpp = menu.ingredients.reduce(
            (acc, item) => acc + (Number(item.costPerCup) || 0),
            0
          );
          const isActive = menu.id === activeMenuId;

          return (
            <div
              key={menu.id}
              className={`group flex items-center justify-between gap-2 px-4 py-3 transition-colors min-w-[210px] lg:min-w-0 shrink-0 lg:shrink ${
                isActive ? "bg-[#2C1A12] text-white" : "hover:bg-[#FAF5EE]"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectMenu(menu.id)}
                className="flex-1 text-left min-w-0 cursor-pointer"
              >
                <div
                  className={`text-sm font-medium truncate ${
                    isActive ? "text-white" : "text-[#2C1A12]"
                  }`}
                >
                  {menu.name}
                </div>
                <div
                  className={`text-xs mt-0.5 tabular-nums truncate ${
                    isActive ? "text-[#E8DFD5]" : "text-[#7D6759]"
                  }`}
                >
                  {menu.cupSize} · HPP {formatRupiah(menuHpp)}
                </div>
              </button>

              {menus.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteMenu(menu.id)}
                  title={`Hapus ${menu.name}`}
                  aria-label={`Hapus ${menu.name}`}
                  className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                    isActive
                      ? "text-[#E8DFD5] hover:text-white hover:bg-[#3E251A]"
                      : "text-[#7D6759] hover:text-red-700 hover:bg-red-50 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100"
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="px-4 py-3 bg-[#FAF5EE] border-t border-[#E8DFD5] flex items-center justify-between">
        <button
          type="button"
          onClick={onResetPresets}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C4538] hover:text-[#2C1A12] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Contoh Resep</span>
        </button>
      </div>
    </aside>
  );
}
