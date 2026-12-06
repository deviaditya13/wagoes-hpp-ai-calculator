import React, { useRef, useState } from "react";
import { Calculator, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { Ingredient, IngredientUnit } from "../types/hpp";
import { formatPercent, formatRupiah } from "../utils/format";
import { RupiahInput } from "./RupiahInput";

interface IngredientSectionProps {
  ingredients: Ingredient[];
  totalHpp: number;
  onAddIngredient: (ingredient: Omit<Ingredient, "id">) => void;
  onUpdateIngredient: (id: string, updated: Omit<Ingredient, "id">) => void;
  onDeleteIngredient: (id: string) => void;
  onLoadSampleMenu: () => void;
}

export function IngredientSection({
  ingredients,
  totalHpp,
  onAddIngredient,
  onUpdateIngredient,
  onDeleteIngredient,
  onLoadSampleMenu,
}: IngredientSectionProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [totalPurchasePrice, setTotalPurchasePrice] = useState<number | "">("");
  const [costPerCup, setCostPerCup] = useState<number | "">("");
  const [showDosageHelper, setShowDosageHelper] = useState(false);
  const [packQuantity, setPackQuantity] = useState("1000");
  const [usagePerCup, setUsagePerCup] = useState("15");
  const [unit, setUnit] = useState<IngredientUnit>("gr");
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPurchasePrice, setEditPurchasePrice] = useState<number | "">("");
  const [editCostPerCup, setEditCostPerCup] = useState<number | "">("");

  const recalcCostPerCup = (
    purchaseVal: number | "",
    packStr: string,
    usageStr: string
  ) => {
    const purchase = Number(purchaseVal);
    const pack = Number(packStr);
    const usage = Number(usageStr);
    if (
      purchaseVal !== "" &&
      Number.isFinite(purchase) &&
      purchase > 0 &&
      Number.isFinite(pack) &&
      pack > 0 &&
      Number.isFinite(usage) &&
      usage > 0
    ) {
      setCostPerCup(Math.round((purchase / pack) * usage));
    }
  };

  const handlePurchasePriceChange = (val: number | "") => {
    setTotalPurchasePrice(val);
    if (showDosageHelper) {
      recalcCostPerCup(val, packQuantity, usagePerCup);
    }
  };

  const handlePackQuantityChange = (val: string) => {
    setPackQuantity(val);
    if (showDosageHelper) {
      recalcCostPerCup(totalPurchasePrice, val, usagePerCup);
    }
  };

  const handleUsagePerCupChange = (val: string) => {
    setUsagePerCup(val);
    if (showDosageHelper) {
      recalcCostPerCup(totalPurchasePrice, packQuantity, val);
    }
  };

  const handleToggleHelper = () => {
    const next = !showDosageHelper;
    setShowDosageHelper(next);
    if (next) {
      recalcCostPerCup(totalPurchasePrice, packQuantity, usagePerCup);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedPurchase =
      totalPurchasePrice === "" ? 0 : Number(totalPurchasePrice);
    const parsedCost = costPerCup === "" ? 0 : Number(costPerCup);

    if (!trimmedName) {
      setFormError("Nama bahan baku wajib diisi.");
      nameInputRef.current?.focus();
      return;
    }
    if (!Number.isFinite(parsedPurchase) || parsedPurchase < 0) {
      setFormError("Harga beli total harus berupa angka yang valid.");
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost <= 0) {
      setFormError("Biaya takaran per gelas harus lebih dari Rp 0.");
      return;
    }

    setFormError(null);
    onAddIngredient({
      name: trimmedName,
      totalPurchasePrice: Math.round(parsedPurchase),
      costPerCup: Math.round(parsedCost),
      ...(showDosageHelper &&
      Number(packQuantity) > 0 &&
      Number(usagePerCup) > 0
        ? {
            packQuantity: Number(packQuantity),
            usagePerCup: Number(usagePerCup),
            unit,
          }
        : {}),
    });

    setName("");
    setTotalPurchasePrice("");
    setCostPerCup("");
    nameInputRef.current?.focus();
  };

  const startEdit = (item: Ingredient) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPurchasePrice(item.totalPurchasePrice);
    setEditCostPerCup(item.costPerCup);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = (item: Ingredient) => {
    const trimmed = editName.trim();
    const purchase = editPurchasePrice === "" ? 0 : Number(editPurchasePrice);
    const cost = editCostPerCup === "" ? 0 : Number(editCostPerCup);
    if (
      !trimmed ||
      !Number.isFinite(purchase) ||
      purchase < 0 ||
      !Number.isFinite(cost) ||
      cost <= 0
    ) {
      return;
    }
    onUpdateIngredient(item.id, {
      name: trimmed,
      totalPurchasePrice: Math.round(purchase),
      costPerCup: Math.round(cost),
      packQuantity: item.packQuantity,
      usagePerCup: item.usagePerCup,
      unit: item.unit,
    });
    setEditingId(null);
  };

  const totalPurchaseSum = ingredients.reduce(
    (acc, i) => acc + i.totalPurchasePrice,
    0
  );

  return (
    <section
      id="kalkulator"
      className="bg-white border border-[#E8DFD5] rounded-xl overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-5 border-b border-[#E8DFD5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#2C1A12] tracking-tight">
            01. Daftar Bahan Baku & Takaran per Gelas
          </h2>
          <p className="text-sm text-[#7D6759] mt-0.5">
            Masukkan setiap komponen kopi, susu, sirup, es, hingga kemasan gelas.
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleHelper}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto ${
            showDosageHelper
              ? "bg-[#2C1A12] text-white border-[#2C1A12]"
              : "bg-white text-[#5C4538] border-[#D9CCB9] hover:bg-[#FAF5EE]"
          }`}
        >
          <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {showDosageHelper
              ? "Tutup Hitung Otomatis"
              : "Hitung dari Isi Kemasan"}
          </span>
        </button>
      </div>

      {/* Form Tambah Bahan */}
      <form
        onSubmit={handleAddSubmit}
        className="px-5 sm:px-6 py-5 bg-[#FAF5EE] border-b border-[#E8DFD5]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-2 lg:col-span-5">
            <label
              htmlFor="ingredient-name"
              className="block text-xs font-medium text-[#5C4538] mb-1.5"
            >
              Nama Bahan Baku
            </label>
            <input
              ref={nameInputRef}
              id="ingredient-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Susu UHT Full Cream 1L"
              className="w-full h-10 px-3 text-sm bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] placeholder:text-[#A39082] focus:outline-none focus:ring-2 focus:ring-[#9A4D1E]/20 focus:border-[#9A4D1E]"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="ingredient-purchase"
              className="block text-xs font-medium text-[#5C4538] mb-1.5"
            >
              Harga Beli Total
            </label>
            <RupiahInput
              id="ingredient-purchase"
              value={totalPurchasePrice}
              onChange={handlePurchasePriceChange}
              placeholder="19.500"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="ingredient-cost"
              className="block text-xs font-medium text-[#5C4538] mb-1.5"
            >
              Biaya / Gelas
            </label>
            <RupiahInput
              id="ingredient-cost"
              value={costPerCup}
              onChange={setCostPerCup}
              placeholder="2.340"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-4 text-sm font-medium text-white bg-[#2C1A12] hover:bg-[#3E251A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        {showDosageHelper && (
          <div className="mt-4 pt-4 border-t border-[#E8DFD5] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label
                htmlFor="pack-qty"
                className="block text-xs font-medium text-[#5C4538] mb-1"
              >
                Isi Kemasan Total
              </label>
              <input
                id="pack-qty"
                type="number"
                min="1"
                value={packQuantity}
                onChange={(e) => handlePackQuantityChange(e.target.value)}
                className="w-full h-9 px-3 text-xs font-mono tabular-nums bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] focus:outline-none focus:border-[#9A4D1E]"
              />
            </div>
            <div>
              <label
                htmlFor="usage-qty"
                className="block text-xs font-medium text-[#5C4538] mb-1"
              >
                Takaran per Gelas
              </label>
              <input
                id="usage-qty"
                type="number"
                min="0.1"
                step="0.5"
                value={usagePerCup}
                onChange={(e) => handleUsagePerCupChange(e.target.value)}
                className="w-full h-9 px-3 text-xs font-mono tabular-nums bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] focus:outline-none focus:border-[#9A4D1E]"
              />
            </div>
            <div>
              <label
                htmlFor="unit-select"
                className="block text-xs font-medium text-[#5C4538] mb-1"
              >
                Satuan
              </label>
              <select
                id="unit-select"
                value={unit}
                onChange={(e) => setUnit(e.target.value as IngredientUnit)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] focus:outline-none focus:border-[#9A4D1E]"
              >
                <option value="gr">Gram (gr)</option>
                <option value="ml">Mililiter (ml)</option>
                <option value="pcs">Pcs / Buah</option>
              </select>
            </div>
            <div className="text-xs text-[#7D6759] pb-2 tabular-nums">
              Rumus: ({formatRupiah(Number(totalPurchasePrice) || 0)} ÷{" "}
              {Number(packQuantity || 0).toLocaleString("id-ID")}) ×{" "}
              {usagePerCup || "0"} {unit}
            </div>
          </div>
        )}

        {formError && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-red-700">
            {formError}
          </p>
        )}
      </form>

      {/* Empty State vs Daftar Bahan */}
      {ingredients.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#2C1A12]">
            Belum ada bahan baku di resep ini
          </p>
          <p className="text-xs text-[#7D6759] mt-1 max-w-md mx-auto">
            Tambahkan bahan seperti biji kopi, susu, sirup, es batu, dan kemasan
            gelas di atas untuk menghitung total modal HPP per gelas secara
            otomatis.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => nameInputRef.current?.focus()}
              className="px-4 py-2 text-xs font-medium text-white bg-[#2C1A12] hover:bg-[#3E251A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tambah Bahan Pertama
            </button>
            <button
              type="button"
              onClick={onLoadSampleMenu}
              className="px-4 py-2 text-xs font-medium text-[#5C4538] bg-white border border-[#D9CCB9] hover:bg-[#FAF5EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Muat Contoh Es Kopi Wagoes
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile List Layout (< md) */}
          <div className="md:hidden divide-y divide-[#E8DFD5]">
            {ingredients.map((item) => {
              const isEditing = editingId === item.id;
              const sharePercent =
                totalHpp > 0 ? (item.costPerCup / totalHpp) * 100 : 0;

              if (isEditing) {
                return (
                  <div key={item.id} className="p-4 bg-[#FDF6EC] space-y-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#5C4538] mb-1">
                        Nama Bahan
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Edit nama bahan"
                        className="w-full h-9 px-3 text-sm bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] focus:outline-none focus:border-[#9A4D1E]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#5C4538] mb-1">
                          Harga Beli Total
                        </label>
                        <RupiahInput
                          size="sm"
                          value={editPurchasePrice}
                          onChange={setEditPurchasePrice}
                          ariaLabel="Edit harga beli total"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#5C4538] mb-1">
                          Biaya / Gelas
                        </label>
                        <RupiahInput
                          size="sm"
                          value={editCostPerCup}
                          onChange={setEditCostPerCup}
                          ariaLabel="Edit biaya per gelas"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="px-3 py-1.5 text-xs font-medium text-[#5C4538] bg-white border border-[#D9CCB9] rounded-lg cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(item)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#2C1A12] rounded-lg cursor-pointer"
                      >
                        Simpan
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#2C1A12]">
                        {item.name}
                      </div>
                      {item.packQuantity && item.usagePerCup && item.unit && (
                        <div className="text-xs text-[#7D6759] mt-0.5 tabular-nums">
                          Takaran {item.usagePerCup} {item.unit} dari{" "}
                          {item.packQuantity.toLocaleString("id-ID")} {item.unit}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Ubah ${item.name}`}
                        className="p-2 text-[#7D6759] hover:text-[#2C1A12] hover:bg-[#FAF5EE] rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIngredient(item.id)}
                        aria-label={`Hapus ${item.name}`}
                        className="p-2 text-[#7D6759] hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-[#7D6759] font-mono tabular-nums">
                      Beli: {formatRupiah(item.totalPurchasePrice)}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#2C1A12]">
                      {formatRupiah(item.costPerCup)} / gelas ·{" "}
                      <span className="text-[#9A4D1E]">
                        {formatPercent(sharePercent)}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="p-4 bg-[#F5EFE6] flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-[#2C1A12]">
                  Total Modal per Gelas (HPP)
                </div>
                <div className="text-xs text-[#7D6759] tabular-nums">
                  {ingredients.length} bahan · Total belanja{" "}
                  {formatRupiah(totalPurchaseSum)}
                </div>
              </div>
              <div className="text-base font-mono tabular-nums font-bold text-[#2C1A12]">
                {formatRupiah(totalHpp)}
              </div>
            </div>
          </div>

          {/* Desktop Ledger Table (md+) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8DFD5] bg-[#F5EFE6]/70 text-xs font-medium text-[#7D6759]">
                  <th className="py-3 pl-6 pr-3">Nama Bahan Baku</th>
                  <th className="py-3 px-3 text-right">Harga Beli Total</th>
                  <th className="py-3 px-3 text-right">Biaya / Gelas</th>
                  <th className="py-3 px-3 text-right">Porsi Modal</th>
                  <th className="py-3 pl-3 pr-6 text-right w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD5] text-sm">
                {ingredients.map((item) => {
                  const isEditing = editingId === item.id;
                  const sharePercent =
                    totalHpp > 0 ? (item.costPerCup / totalHpp) * 100 : 0;

                  if (isEditing) {
                    return (
                      <tr key={item.id} className="bg-[#FDF6EC]">
                        <td className="py-2.5 pl-6 pr-3">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            aria-label="Edit nama bahan"
                            className="w-full h-8 px-2.5 text-sm bg-white border border-[#D9CCB9] rounded-md text-[#2C1A12] focus:outline-none focus:border-[#9A4D1E]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <RupiahInput
                            size="sm"
                            align="right"
                            value={editPurchasePrice}
                            onChange={setEditPurchasePrice}
                            ariaLabel="Edit harga beli total"
                            className="w-36 ml-auto"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <RupiahInput
                            size="sm"
                            align="right"
                            value={editCostPerCup}
                            onChange={setEditCostPerCup}
                            ariaLabel="Edit biaya per gelas"
                            className="w-32 ml-auto"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right text-xs font-mono tabular-nums text-[#7D6759]">
                          —
                        </td>
                        <td className="py-2.5 pl-3 pr-6 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => saveEdit(item)}
                              title="Simpan perubahan"
                              aria-label="Simpan perubahan"
                              className="p-1.5 text-emerald-800 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              title="Batal"
                              aria-label="Batal edit"
                              className="p-1.5 text-[#7D6759] hover:bg-[#F5EFE6] rounded-md transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAF5EE]/80 transition-colors"
                    >
                      <td className="py-3 pl-6 pr-3">
                        <div className="font-medium text-[#2C1A12]">
                          {item.name}
                        </div>
                        {item.packQuantity && item.usagePerCup && item.unit && (
                          <div className="text-xs text-[#7D6759] mt-0.5 tabular-nums">
                            Takaran {item.usagePerCup} {item.unit} dari kemasan{" "}
                            {item.packQuantity.toLocaleString("id-ID")}{" "}
                            {item.unit}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#5C4538] whitespace-nowrap">
                        {formatRupiah(item.totalPurchasePrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#2C1A12] whitespace-nowrap">
                        {formatRupiah(item.costPerCup)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <div className="w-16 h-1.5 bg-[#EFE6DA] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#9A4D1E] rounded-full"
                              style={{ width: `${Math.min(sharePercent, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono tabular-nums text-[#5C4538] w-11 text-right">
                            {formatPercent(sharePercent)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pl-3 pr-6 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            title={`Ubah ${item.name}`}
                            aria-label={`Ubah ${item.name}`}
                            className="p-1.5 text-[#7D6759] hover:text-[#2C1A12] hover:bg-[#F5EFE6] rounded-md transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteIngredient(item.id)}
                            title={`Hapus ${item.name}`}
                            aria-label={`Hapus ${item.name}`}
                            className="p-1.5 text-[#7D6759] hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#E8DFD5] bg-[#F5EFE6]">
                  <td className="py-3.5 pl-6 pr-3 font-semibold text-[#2C1A12] text-sm">
                    Total Modal per Gelas (HPP)
                    <span className="font-normal text-[#7D6759] ml-2 text-xs">
                      · {ingredients.length} bahan baku
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right text-xs text-[#5C4538] font-mono tabular-nums whitespace-nowrap">
                    {formatRupiah(totalPurchaseSum)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-base text-[#2C1A12] whitespace-nowrap">
                    {formatRupiah(totalHpp)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-xs font-medium text-[#5C4538]">
                    100.0%
                  </td>
                  <td className="py-3.5 pl-3 pr-6" />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
