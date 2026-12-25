import React, { useRef } from "react";
import { CalendarDays } from "lucide-react";
import { useT } from "../../../i18n/I18nContext";
import { fmtDate } from "../domain/eventPlan";

interface EventDatePickerProps {
  value: string;
  onChange: (v: string) => void;
  className?: string;
}

const EventDatePicker: React.FC<EventDatePickerProps> = ({
  value,
  onChange,
  className = "",
}) => {
  const { t, date } = useT();
  const inputRef = useRef<HTMLInputElement>(null);

  const open = () => {
    try {
      inputRef.current?.showPicker();
    } catch {
      inputRef.current?.click();
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={open}
        aria-label={t("calendar.create.selectDate")}
        className="flex items-center gap-2 w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-sm text-white hover:border-primary/40 transition-colors cursor-pointer"
      >
        <CalendarDays size={14} className="text-slate-400 shrink-0" />
        <span className="capitalize">
          {value ? fmtDate(value, date) : t("calendar.create.selectDate")}
        </span>
      </button>
      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        tabIndex={-1}
        style={{
          position: "absolute",
          opacity: 0,
          pointerEvents: "none",
          width: 1,
          height: 1,
          top: 0,
          left: 0,
        }}
      />
    </div>
  );
};

export default EventDatePicker;
