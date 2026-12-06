import React, { useRef } from "react";

interface RupiahInputProps {
  id?: string;
  value: number | "";
  onChange: (numericValue: number | "") => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  size?: "sm" | "md";
  align?: "left" | "right";
}

export function RupiahInput({
  id,
  value,
  onChange,
  placeholder = "0",
  ariaLabel,
  className = "",
  size = "md",
  align = "left",
}: RupiahInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const displayValue =
    value === "" || value === undefined || Number.isNaN(value)
      ? ""
      : Math.max(0, Math.round(value)).toLocaleString("id-ID");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const selectionStart = e.target.selectionStart ?? raw.length;
    const digitsBeforeCursor = raw
      .slice(0, selectionStart)
      .replace(/\D/g, "").length;

    const digitsOnly = raw.replace(/\D/g, "");
    if (!digitsOnly) {
      onChange("");
      return;
    }

    const parsed = Number(digitsOnly);
    onChange(parsed);

    const formatted = parsed.toLocaleString("id-ID");
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      let digitCount = 0;
      let newPos = formatted.length;
      for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i])) {
          digitCount++;
        }
        if (digitCount >= digitsBeforeCursor) {
          newPos = i + 1;
          break;
        }
      }
      if (digitsBeforeCursor === 0) newPos = 0;
      el.setSelectionRange(newPos, newPos);
    });
  };

  const heightClass = size === "sm" ? "h-8 text-xs" : "h-10 text-sm";

  return (
    <div className={`relative flex items-center ${className}`}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 font-mono text-xs font-medium text-[#7D6759] select-none"
      >
        Rp
      </span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={`w-full ${heightClass} pl-9 pr-3 font-mono tabular-nums bg-white border border-[#D9CCB9] rounded-lg text-[#2C1A12] placeholder:text-[#A39082] focus:outline-none focus:ring-2 focus:ring-[#9A4D1E]/20 focus:border-[#9A4D1E] ${
          align === "right" ? "text-right" : "text-left"
        }`}
      />
    </div>
  );
}
