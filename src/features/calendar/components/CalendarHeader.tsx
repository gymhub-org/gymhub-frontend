import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  RefreshCw,
  Upload,
  Calendar as CalIcon,
} from "lucide-react";
import { useT } from "../../../i18n/I18nContext";

interface Props {
  currentDate: Date;
  isSyncing: boolean;
  syncPhase?: string;
  /** When the last sync without errors finished, on this browser. */
  lastSynced?: Date | null;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onSync: () => void;
  onImport: () => void;
  onCreateEvent: () => void;
  onUploadCardio: () => void;
}

const CalendarHeader: React.FC<Props> = ({
  currentDate,
  isSyncing,
  syncPhase,
  lastSynced,
  onPrev,
  onNext,
  onToday,
  onSync,
  onImport,
  onCreateEvent,
  onUploadCardio,
}) => {
  const { t, date } = useT();
  return (
    <div className="flex justify-between items-center bg-white/[0.02] border border-white/[0.06] px-4 py-2 rounded-lg shrink-0">
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex w-10 h-10 bg-primary/10 rounded-md items-center justify-center text-primary border border-primary/20 shrink-0">
          <CalIcon size={20} />
        </div>
        <div className="flex flex-col">
          <h1 className="hidden sm:block text-xl font-bold text-white tracking-tighter">
            {t("calendar.title")}
          </h1>
          <p className="text-xs sm:text-xs font-bold sm:font-semibold text-white sm:text-slate-500 tracking-wide capitalize">
            {date(currentDate, "MMMM yyyy")}
          </p>
          {!isSyncing && lastSynced && (
            <p className="text-xs text-slate-400 mt-0.5">
              {t("calendar.header.lastSynced", {
                date: date(lastSynced, "d MMM, HH:mm"),
              })}
            </p>
          )}
          {isSyncing && syncPhase && (
            <p className="text-xs font-bold text-primary/80 tracking-[0.12em] mt-0.5 animate-pulse">
              {syncPhase}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={onUploadCardio}
          title={t("calendar.header.uploadCardio")}
          aria-label={t("calendar.header.uploadCardio")}
          className="p-2 hover:bg-primary/10 rounded-md transition-all text-slate-500 hover:text-primary border border-transparent hover:border-primary/20"
        >
          <Upload size={15} />
        </button>
        <button
          onClick={onImport}
          title={t("calendar.pending.title")}
          aria-label={t("calendar.pending.title")}
          className="p-2 hover:bg-primary/10 rounded-md transition-all text-slate-500 hover:text-primary border border-transparent hover:border-primary/20"
        >
          <Download size={15} />
        </button>
        <button
          onClick={onCreateEvent}
          title={t("calendar.header.newEvent")}
          aria-label={t("calendar.header.newEvent")}
          className="p-2 hover:bg-primary/10 rounded-md transition-all text-slate-500 hover:text-primary border border-transparent hover:border-primary/20"
        >
          <Plus size={16} />
        </button>
        <button
          onClick={onSync}
          disabled={isSyncing}
          title={t("calendar.header.sync")}
          aria-label={t("calendar.header.sync")}
          className="p-2 hover:bg-primary/10 rounded-md transition-all text-slate-500 hover:text-primary border border-transparent hover:border-primary/20 disabled:opacity-40"
        >
          <RefreshCw size={15} className={isSyncing ? "animate-spin" : ""} />
        </button>
        <div className="flex bg-black/40 p-1 rounded-md border border-white/5 items-center gap-0.5">
          <button
            onClick={onPrev}
            aria-label={t("common.previous")}
            className="p-1.5 hover:bg-white/5 rounded-md transition-all text-slate-400 hover:text-white"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            onClick={onToday}
            className="hidden sm:block px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-white hover:bg-white/5 rounded-md transition-all tracking-wide"
          >
            {t("calendar.header.today")}
          </button>
          <button
            onClick={onNext}
            aria-label={t("common.next")}
            className="p-1.5 hover:bg-white/5 rounded-md transition-all text-slate-400 hover:text-white"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
export default CalendarHeader;
