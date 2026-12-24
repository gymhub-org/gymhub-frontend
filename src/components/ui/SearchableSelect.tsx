import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  /** Secondary text shown after the label (e.g. the muscle of an exercise). */
  hint?: string;
}

interface Props {
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the control. */
  label: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText: string;
  className?: string;
}

/** Lowercase and strip accents so "triceps" finds "tríceps". */
export const normalizeText = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * Searchable single-select following the ARIA combobox pattern: the trigger
 * opens a popup with a filter input and a listbox navigable by keyboard.
 */
const SearchableSelect: React.FC<Props> = ({
  options,
  value,
  onChange,
  label,
  placeholder = "",
  searchPlaceholder = "",
  emptyText,
  className = "",
}) => {
  const id = useId();
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return options;
    return options.filter((o) =>
      normalizeText(`${o.label} ${o.hint ?? ""}`).includes(q),
    );
  }, [options, query]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = (opt: SelectOption) => {
    onChange(opt.value);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) choose(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-white/10 bg-black/30 text-sm font-semibold text-white hover:border-primary/40 transition-colors"
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown
          size={16}
          className={`text-slate-500 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full left-0 right-0 mt-2 z-50 rounded-lg border border-white/10 shadow-lg"
          style={{ background: "#0d1526" }}
        >
          <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
            <Search size={14} className="text-slate-500 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              role="searchbox"
              aria-label={label}
              aria-controls={listId}
              aria-activedescendant={
                filtered[active] ? `${id}-opt-${active}` : undefined
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-600 outline-none"
            />
          </div>
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="max-h-64 overflow-y-auto no-scrollbar py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-sm text-slate-500">{emptyText}</li>
            ) : (
              filtered.map((o, i) => (
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                  className={`px-4 py-2.5 text-sm cursor-pointer flex items-baseline justify-between gap-3 ${
                    o.value === value ? "text-primary" : "text-slate-300"
                  } ${i === active ? "bg-white/5" : ""}`}
                >
                  <span className="truncate">{o.label}</span>
                  {o.hint && (
                    <span className="text-xs text-slate-600 shrink-0">
                      {o.hint}
                    </span>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
