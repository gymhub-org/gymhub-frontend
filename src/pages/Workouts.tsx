import { displayName } from "../services/exercise";
import Reveal from "../components/ui/Reveal";
import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Filter,
  History,
  X,
} from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { SkeletonWorkoutRow } from "../components/ui/Skeleton";
import ErrorState from "../components/ui/ErrorState";
import { useNavigate } from "react-router-dom";
import WorkoutCard from "../components/workouts/WorkoutCard";
import { useWorkoutHistory } from "../components/workouts/hooks/useWorkoutHistory";
import { useT } from "../i18n/I18nContext";

const SKELETON_COUNT = 5;

/* ── Section header ───────────────────────────────────────────── */
const SectionHeader: React.FC<{
  icon: React.ReactNode;
  label: string;
  count: number;
  accent?: boolean;
}> = ({ icon, label, count, accent = false }) => (
  <div className="flex items-center gap-3">
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-md border shrink-0 ${
        accent
          ? "bg-primary/8 border-primary/20"
          : "bg-white/[0.03] border-white/8"
      }`}
    >
      {icon}
      <span
        className={`text-xs font-bold tracking-wide ${
          accent ? "text-primary/70" : "text-slate-500"
        }`}
      >
        {label}
      </span>
      <span
        className={`text-xs font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
          accent ? "bg-primary/15 text-primary" : "bg-white/5 text-slate-500"
        }`}
      >
        {count}
      </span>
    </div>
    <div className={`h-px flex-1 ${accent ? "bg-primary/10" : "bg-white/5"}`} />
  </div>
);

const DateField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ label, value, onChange }) => (
  <label className="flex flex-col gap-1 text-xs font-bold text-slate-400">
    {label}
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="input-field py-1.5 px-2 text-sm"
    />
  </label>
);

/* ── Main page ────────────────────────────────────────────────── */
const Workouts: React.FC = () => {
  const { t } = useT();
  const navigate = useNavigate();

  const [showFilters, setShowFilters] = useState(false);
  const {
    workouts,
    loading,
    loadError,
    reload: fetchWorkouts,
    hasOlder,
    loadingOlder,
    olderError,
    loadOlder,
    muscles,
    upcoming,
    history,
    paginatedHistory,
    totalPages,
    currentPage,
    setCurrentPage,
    healthDataOnly,
    setHealthDataOnly,
    selectedMuscles,
    setSelectedMuscles,
    muscleFilterMode,
    setMuscleFilterMode,
    from,
    setFrom,
    to,
    setTo,
    hasRange,
    invalidRange,
  } = useWorkoutHistory();

  const activeFilters =
    (healthDataOnly ? 1 : 0) + selectedMuscles.length + (hasRange ? 1 : 0);
  // With a period chosen the filters stay even when it holds nothing.
  const canFilter = hasRange || (!loading && !loadError && workouts.length > 0);
  const clearFilters = () => {
    setHealthDataOnly(false);
    setSelectedMuscles([]);
    setFrom("");
    setTo("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-white tracking-tight">
          {t("nav.workouts")}
        </h1>
        <p className="text-slate-500 text-xs font-medium mt-2">
          {t("workouts.subtitle")}
        </p>
      </div>

      {canFilter && (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-bold tracking-wide transition-all ${
              showFilters || activeFilters > 0
                ? "bg-primary/10 border-primary/30 text-primary"
                : "bg-white/[0.03] border-white/8 text-slate-500 hover:text-white"
            }`}
          >
            <Filter size={11} />
            {t("workouts.filters")}
            {activeFilters > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/20 text-primary tabular-nums text-xs font-bold">
                {activeFilters}
              </span>
            )}
          </button>
          {!showFilters && activeFilters > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.03] border border-white/8 text-xs text-slate-500 hover:text-white"
            >
              <X size={9} /> {t("workouts.clear")}
            </button>
          )}
        </div>
      )}

      {showFilters && canFilter && (
        <div className="glass-card p-4 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <DateField
              label={t("workouts.from")}
              value={from}
              onChange={setFrom}
            />
            <DateField label={t("workouts.to")} value={to} onChange={setTo} />
          </div>
          {invalidRange && (
            <p role="alert" className="text-danger text-xs">
              {t("workouts.invalidRange")}
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-slate-500">
              {t("calendar.legend.withHealth")}
            </span>
            <button
              onClick={() => setHealthDataOnly((v) => !v)}
              className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${
                healthDataOnly ? "bg-primary" : "bg-white/10"
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                  healthDataOnly ? "left-5" : "left-0.5"
                }`}
              />
            </button>
          </div>

          {muscles.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold tracking-wide text-slate-500">
                  {t("workouts.byMuscle")}
                </span>
                {selectedMuscles.length > 1 && (
                  <div className="flex bg-black/20 p-0.5 rounded-md border border-white/5">
                    {(["or", "and"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setMuscleFilterMode(mode)}
                        className={`px-2 py-0.5 rounded-md text-xs font-bold tracking-wide transition-all ${
                          muscleFilterMode === mode
                            ? "bg-primary text-white"
                            : "text-slate-500 hover:text-white"
                        }`}
                      >
                        {mode === "or"
                          ? t("workouts.mode.or")
                          : t("workouts.mode.and")}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {muscles.map((m) => {
                  const active = selectedMuscles.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() =>
                        setSelectedMuscles((prev) =>
                          active
                            ? prev.filter((id) => id !== m.id)
                            : [...prev, m.id],
                        )
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border transition-all ${
                        active
                          ? "bg-primary/15 border-primary/40 text-primary"
                          : "bg-white/[0.03] border-white/8 text-slate-500 hover:text-white hover:border-white/20"
                      }`}
                    >
                      {displayName(m)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <Reveal loading={loading}>
        {loading ? (
          <div className="grid gap-4">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <SkeletonWorkoutRow key={i} />
            ))}
          </div>
        ) : loadError ? (
          <ErrorState onRetry={fetchWorkouts} />
        ) : workouts.length === 0 && !hasRange ? (
          <div className="glass-card py-20 text-center">
            <div className="w-16 h-16 bg-white/[0.03] rounded-lg flex items-center justify-center mx-auto mb-6 text-slate-600">
              <Dumbbell size={32} />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight mb-2">
              {t("workouts.emptyTitle")}
            </h3>
            <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">
              {t("workouts.emptyBody")}
            </p>
            <button
              onClick={() => navigate("/settings")}
              className="btn-primary px-6 py-2.5 text-xs"
            >
              {t("workouts.goSettings")}
            </button>
          </div>
        ) : (
          <>
            {/* ── Filter empty state ── */}
            {upcoming.length === 0 && history.length === 0 && (
              <div className="glass-card py-16 text-center">
                <div className="w-12 h-12 bg-white/[0.03] rounded-lg flex items-center justify-center mx-auto mb-4 text-slate-600">
                  <Filter size={22} />
                </div>
                <h3 className="text-base font-bold text-white tracking-tight mb-1">
                  {t("workouts.noResults")}
                </h3>
                <p className="text-slate-500 text-xs mb-5">
                  {t("workouts.noMatch")}
                </p>
                <button
                  onClick={clearFilters}
                  className="btn-secondary text-xs px-5 py-2 rounded-md"
                >
                  {t("workouts.clearFilters")}
                </button>
              </div>
            )}

            {/* ── Upcoming section ── */}
            {upcoming.length > 0 && (
              <div className="space-y-3">
                <SectionHeader
                  icon={<CalendarIcon size={11} className="text-primary" />}
                  label={t("workouts.upcoming")}
                  count={upcoming.length}
                  accent
                />
                <AnimatePresence>
                  {upcoming.map((w, i) => (
                    <WorkoutCard key={w.id} workout={w} index={i} isUpcoming />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* ── History section ── */}
            {history.length > 0 && (
              <div className="space-y-3">
                <SectionHeader
                  icon={<History size={11} className="text-slate-500" />}
                  label={t("nav.history")}
                  count={history.length}
                />
                <div className="grid gap-4">
                  <AnimatePresence>
                    {paginatedHistory.map((w, i) => (
                      <WorkoutCard
                        key={w.id}
                        workout={w}
                        index={i}
                        isUpcoming={false}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 pt-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      aria-label={t("common.previous")}
                      className="p-2 btn-secondary rounded-md disabled:opacity-30"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span className="text-xs font-medium text-slate-500">
                      {t("workouts.page", {
                        current: currentPage,
                        total: totalPages,
                      })}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                      aria-label={t("common.next")}
                      className="p-2 btn-secondary rounded-md disabled:opacity-30"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </Reveal>

      {/* ── Older sessions: the history opens with the latest 90 days ── */}
      {!loading && !loadError && hasOlder && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            onClick={loadOlder}
            disabled={loadingOlder}
            className="btn-secondary text-xs px-5 py-2 rounded-md disabled:opacity-40"
          >
            {loadingOlder ? t("common.loading") : t("workouts.loadOlder")}
          </button>
          {olderError && (
            <p role="alert" className="text-danger text-xs">
              {t("workouts.olderError")}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Workouts;
