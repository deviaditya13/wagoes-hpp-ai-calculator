import { useEffect, useMemo, useState } from "react";
import { AiPricingAdvisor } from "./components/AiPricingAdvisor";
import { FooterBar } from "./components/FooterBar";
import { HeaderBar } from "./components/HeaderBar";
import { IngredientSection } from "./components/IngredientSection";
import { MenuOverviewSection } from "./components/MenuOverviewSection";
import { MenuSidebar } from "./components/MenuSidebar";
import { PricingSimulator } from "./components/PricingSimulator";
import { ReportExportSection } from "./components/ReportExportSection";
import { DEFAULT_COFFEE_MENUS } from "./data/presets";
import { AiPricingAdvice, CoffeeMenu, Ingredient } from "./types/hpp";
import {
  buildSummaryReportText,
  downloadReportFile,
} from "./utils/report";
import { loadInitialMenus, saveMenusToStorage } from "./utils/storage";

export default function App() {
  const [menus, setMenus] = useState<CoffeeMenu[]>(loadInitialMenus);
  const [activeMenuId, setActiveMenuId] = useState<string>(
    () => menus[0]?.id ?? DEFAULT_COFFEE_MENUS[0].id
  );

  const [adviceByMenu, setAdviceByMenu] = useState<
    Record<string, AiPricingAdvice>
  >({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [downloadedReport, setDownloadedReport] = useState(false);

  useEffect(() => {
    saveMenusToStorage(menus);
  }, [menus]);

  const activeMenu = useMemo(() => {
    return menus.find((m) => m.id === activeMenuId) ?? menus[0];
  }, [menus, activeMenuId]);

  const totalHpp = useMemo(() => {
    if (!activeMenu) return 0;
    return activeMenu.ingredients.reduce(
      (sum, item) => sum + (Number(item.costPerCup) || 0),
      0
    );
  }, [activeMenu]);

  const updateActiveMenu = (updater: (menu: CoffeeMenu) => CoffeeMenu) => {
    if (!activeMenu) return;
    setMenus((prev) =>
      prev.map((m) => (m.id === activeMenu.id ? updater(m) : m))
    );
  };

  const handleSelectMenu = (id: string) => {
    setActiveMenuId(id);
    setAiError(null);
  };

  const handleCreateNewMenu = () => {
    const newId = `menu-${Date.now()}`;
    const newMenu: CoffeeMenu = {
      id: newId,
      name: "Menu Kopi Baru",
      cupSize: "14 oz (350 ml)",
      targetMarginPercent: 65,
      sellingPrice: 18000,
      dailyCupEstimate: 40,
      ingredients: [],
    };
    setMenus((prev) => [newMenu, ...prev]);
    setActiveMenuId(newId);
    setAiError(null);
    document
      .getElementById("kalkulator")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteMenu = (id: string) => {
    if (menus.length <= 1) return;
    const filtered = menus.filter((m) => m.id !== id);
    setMenus(filtered);
    if (activeMenuId === id && filtered[0]) {
      setActiveMenuId(filtered[0].id);
    }
  };

  const handleResetPresets = () => {
    setMenus(DEFAULT_COFFEE_MENUS);
    setActiveMenuId(DEFAULT_COFFEE_MENUS[0].id);
    setAdviceByMenu({});
    setAiError(null);
  };

  const handleAddIngredient = (ingredient: Omit<Ingredient, "id">) => {
    const newIngredient: Ingredient = {
      ...ingredient,
      id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    updateActiveMenu((menu) => ({
      ...menu,
      ingredients: [...menu.ingredients, newIngredient],
    }));
  };

  const handleUpdateIngredient = (
    id: string,
    updated: Omit<Ingredient, "id">
  ) => {
    updateActiveMenu((menu) => ({
      ...menu,
      ingredients: menu.ingredients.map((item) =>
        item.id === id ? { ...updated, id } : item
      ),
    }));
  };

  const handleDeleteIngredient = (id: string) => {
    updateActiveMenu((menu) => ({
      ...menu,
      ingredients: menu.ingredients.filter((item) => item.id !== id),
    }));
  };

  const handleLoadSampleIntoCurrent = () => {
    const sample = DEFAULT_COFFEE_MENUS[0];
    updateActiveMenu((menu) => ({
      ...menu,
      name: menu.name === "Menu Kopi Baru" ? sample.name : menu.name,
      ingredients: sample.ingredients.map((ing) => ({
        ...ing,
        id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
    }));
  };

  const handleRequestAiAdvice = async () => {
    if (!activeMenu) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch("/api/ai/pricing-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drinkName: activeMenu.name,
          cupSize: activeMenu.cupSize,
          ingredients: activeMenu.ingredients.map((i) => ({
            name: i.name,
            totalPurchasePrice: i.totalPurchasePrice,
            costPerCup: i.costPerCup,
          })),
          totalHppPerCup: totalHpp,
          targetMarginPercent: activeMenu.targetMarginPercent,
          currentSellingPrice: activeMenu.sellingPrice,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Gagal terhubung ke layanan AI. Silakan coba beberapa saat lagi."
        );
      }

      setAdviceByMenu((prev) => ({
        ...prev,
        [activeMenu.id]: data as AiPricingAdvice,
      }));
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses saran AI.";
      setAiError(msg);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopySummary = async () => {
    if (!activeMenu) return;
    const reportText = buildSummaryReportText(
      activeMenu,
      totalHpp,
      adviceByMenu[activeMenu.id]
    );
    try {
      await navigator.clipboard.writeText(reportText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleDownloadReport = () => {
    if (!activeMenu) return;
    const reportText = buildSummaryReportText(
      activeMenu,
      totalHpp,
      adviceByMenu[activeMenu.id]
    );
    downloadReportFile(activeMenu.name, reportText);
    setDownloadedReport(true);
    setTimeout(() => setDownloadedReport(false), 2000);
  };

  if (!activeMenu) return null;

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#2C1A12] flex flex-col">
      <HeaderBar onCreateNewMenu={handleCreateNewMenu} />

      <div
        id="top"
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5 sm:gap-6 lg:gap-8 items-start"
      >
        <MenuSidebar
          menus={menus}
          activeMenuId={activeMenu.id}
          onSelectMenu={handleSelectMenu}
          onDeleteMenu={handleDeleteMenu}
          onResetPresets={handleResetPresets}
        />

        <main className="min-w-0 space-y-6">
          <MenuOverviewSection
            menu={activeMenu}
            totalHpp={totalHpp}
            copiedSummary={copiedSummary}
            onChangeName={(name) => updateActiveMenu((m) => ({ ...m, name }))}
            onChangeCupSize={(cupSize) =>
              updateActiveMenu((m) => ({ ...m, cupSize }))
            }
            onCopySummary={handleCopySummary}
          />

          <IngredientSection
            ingredients={activeMenu.ingredients}
            totalHpp={totalHpp}
            onAddIngredient={handleAddIngredient}
            onUpdateIngredient={handleUpdateIngredient}
            onDeleteIngredient={handleDeleteIngredient}
            onLoadSampleMenu={handleLoadSampleIntoCurrent}
          />

          <PricingSimulator
            totalHpp={totalHpp}
            sellingPrice={activeMenu.sellingPrice}
            targetMarginPercent={activeMenu.targetMarginPercent}
            dailyCupEstimate={activeMenu.dailyCupEstimate}
            onChangeSellingPrice={(price) =>
              updateActiveMenu((m) => ({ ...m, sellingPrice: price }))
            }
            onChangeTargetMargin={(margin) =>
              updateActiveMenu((m) => ({ ...m, targetMarginPercent: margin }))
            }
            onChangeDailyEstimate={(cups) =>
              updateActiveMenu((m) => ({ ...m, dailyCupEstimate: cups }))
            }
          />

          <AiPricingAdvisor
            drinkName={activeMenu.name}
            totalHpp={totalHpp}
            currentSellingPrice={activeMenu.sellingPrice}
            ingredientCount={activeMenu.ingredients.length}
            advice={adviceByMenu[activeMenu.id] ?? null}
            isLoading={aiLoading}
            error={aiError}
            onRequestAdvice={handleRequestAiAdvice}
            onApplyRecommendedPrice={(price) =>
              updateActiveMenu((m) => ({ ...m, sellingPrice: price }))
            }
          />

          <ReportExportSection
            menuName={activeMenu.name}
            copiedSummary={copiedSummary}
            downloadedReport={downloadedReport}
            onCopySummary={handleCopySummary}
            onDownloadReport={handleDownloadReport}
          />
        </main>
      </div>

      <FooterBar />
    </div>
  );
}
