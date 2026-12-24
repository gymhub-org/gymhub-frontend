import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { displayName, type Muscle } from "../../services/exercise";
import { useT } from "../../i18n/I18nContext";

interface MuscleSelectProps {
  muscles: Muscle[];
  value: string;
  onChange: (id: string) => void;
  /** `sm` is the compact inline variant used inside list rows. */
  size?: "sm" | "md";
  /** Text shown while nothing is selected; defaults to the generic "Select". */
  placeholder?: string;
}

const STYLES = {
  sm: {
    trigger: "px-2.5 py-1.5 rounded-lg text-[10px]",
    idle: "border-white/10 hover:border-white/20",
    chevron: 11,
    menu: "mt-1",
    list: "max-h-[160px]",
    row: "px-3 py-2",
    labelSize: "text-[9px]",
    check: 10,
  },
  md: {
    trigger: "px-3 py-2.5 rounded-xl text-xs",
    idle: "border-white/5 hover:border-white/10",
    chevron: 13,
    menu: "mt-1.5",
    list: "max-h-[180px]",
    row: "px-4 py-2.5",
    labelSize: "text-[10px]",
    check: 11,
  },
} as const;

/** Single-select muscle dropdown shared by the request modals and the admin panel. */
const MuscleSelect: React.FC<MuscleSelectProps> = ({
  muscles,
  value,
  onChange,
  size = "md",
  placeholder,
}) => {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const selected = muscles.find((m) => m.id === value);
  const s = STYLES[size];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between border font-black uppercase tracking-widest transition-all ${s.trigger} ${
          selected
            ? "bg-primary/10 border-primary/40 text-primary"
            : `bg-white/[0.02] ${s.idle} text-slate-400`
        }`}
      >
        <span>
          {selected
            ? displayName(selected)
            : (placeholder ?? t("common.select"))}
        </span>
        <ChevronDown size={s.chevron} className="text-slate-500" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className={`absolute top-full left-0 right-0 ${s.menu} bg-surface border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden`}
          >
            <div className={`${s.list} overflow-y-auto py-1`}>
              {muscles.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onChange(m.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between ${s.row} hover:bg-white/5 transition-colors ${
                    value === m.id ? "text-primary" : "text-slate-400"
                  }`}
                >
                  <span
                    className={`${s.labelSize} font-black uppercase tracking-widest`}
                  >
                    {displayName(m)}
                  </span>
                  {value === m.id && <CheckCircle2 size={s.check} />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MuscleSelect;
