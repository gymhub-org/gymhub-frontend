import React, { useEffect, useState } from "react";
import { CheckCircle2, Pencil, XCircle } from "lucide-react";
import AdminEditForm from "./AdminEditForm";
import { SkeletonBlock } from "../ui/Skeleton";
import { useT } from "../../i18n/I18nContext";
import { useOnLocaleChange } from "../../i18n/useOnLocaleChange";
import { useToast } from "../../context/ToastContext";
import type { MessageKey } from "../../i18n";
import { exerciseService, type Muscle } from "../../services/exercise";
import {
  exerciseRequestService,
  type ExerciseRequest,
} from "../../services/exerciseRequests";

// ─── Requests tab ─────────────────────────────────────────────────────────────

type FilterStatus = "pending" | "approved" | "rejected";

const FILTER_LABELS: { id: FilterStatus; labelKey: MessageKey }[] = [
  { id: "pending", labelKey: "admin.filter.pending" },
  { id: "approved", labelKey: "admin.filter.approved" },
  { id: "rejected", labelKey: "admin.filter.rejected" },
];

const AdminRequestsPanel: React.FC = () => {
  const { t, shortDate } = useT();
  const { addToast } = useToast();
  const [filter, setFilter] = useState<FilterStatus>("pending");
  const [requests, setRequests] = useState<ExerciseRequest[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actioning, setActioning] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadRequests = async (status: FilterStatus) => {
    setLoading(true);
    setLoadError(false);
    try {
      const data = await exerciseRequestService.getAllRequests(status);
      setRequests(data);
    } catch {
      setRequests([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const loadMuscles = () =>
    exerciseService
      .getMuscles()
      .then(setMuscles)
      .catch(() => addToast(t("common.musclesLoadError"), "error"));

  useEffect(() => {
    loadMuscles();
  }, []);

  useEffect(() => {
    loadRequests(filter);
  }, [filter]);

  // Muscle and exercise names come back in the request language.
  useOnLocaleChange(() => {
    loadMuscles();
    loadRequests(filter);
  });

  const handleApprove = async (id: string) => {
    setActioning(id);
    try {
      await exerciseRequestService.approveRequest(id);
      addToast(t("admin.approved"), "success");
      loadRequests(filter);
    } catch (err: any) {
      addToast(err.response?.data?.detail || t("admin.approveError"), "error");
    } finally {
      setActioning(null);
    }
  };

  const handleReject = async (id: string) => {
    setActioning(id);
    try {
      await exerciseRequestService.rejectRequest(id, rejectReason || undefined);
      addToast(t("admin.rejected"), "success");
      setRejectingId(null);
      setRejectReason("");
      loadRequests(filter);
    } catch (err: any) {
      addToast(err.response?.data?.detail || t("admin.rejectError"), "error");
    } finally {
      setActioning(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Filter tabs */}
      <div className="flex gap-1 p-0.5 bg-black/20 rounded-xl border border-white/[0.04]">
        {FILTER_LABELS.map(({ id, labelKey }) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
              filter === id
                ? "bg-white/10 text-white"
                : "text-slate-600 hover:text-slate-400"
            }`}
          >
            {t(labelKey)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col gap-1.5">
          {[1, 2].map((i) => (
            <SkeletonBlock key={i} className="h-14" />
          ))}
        </div>
      ) : loadError ? (
        <div role="alert" className="flex flex-col items-center gap-2 py-6">
          <p className="text-[10px] font-black text-danger uppercase tracking-widest">
            {t("admin.requests.loadError")}
          </p>
          <button
            onClick={() => loadRequests(filter)}
            className="px-3 py-1.5 rounded-lg bg-white/5 text-slate-300 font-black text-[9px] uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : requests.length === 0 ? (
        <p className="text-center text-[10px] font-black text-slate-600 uppercase tracking-widest py-6">
          {t("admin.requests.empty")}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {requests.map((req) => (
            <div
              key={req.id}
              className="flex flex-col gap-2 p-3 bg-white/[0.02] rounded-xl border border-white/[0.05]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[10px] font-black text-white truncate">
                    {req.exercise_name}
                  </span>
                  <span className="text-[9px] text-slate-500 truncate">
                    {req.type === "exercise"
                      ? t("admin.requests.muscle", {
                          name: req.muscle?.name ?? req.muscle_id ?? "—",
                        })
                      : t("admin.requests.newMuscle", {
                          name: req.muscle_name ?? "—",
                        })}
                  </span>
                  <span className="text-[9px] text-slate-600 truncate">
                    {req.requested_by.name} · {req.requested_by.email}
                  </span>
                  {req.status === "rejected" && req.rejection_reason && (
                    <span className="text-[9px] text-danger/70 truncate">
                      {t("admin.requests.reason", {
                        reason: req.rejection_reason,
                      })}
                    </span>
                  )}
                </div>
                <span className="text-[9px] text-slate-600 shrink-0 mt-0.5">
                  {shortDate(new Date(req.created_at))}
                </span>
              </div>

              {req.status === "pending" && (
                <>
                  {editingId === req.id ? (
                    <AdminEditForm
                      req={req}
                      muscles={muscles}
                      onCancel={() => setEditingId(null)}
                      onSaved={() => {
                        setEditingId(null);
                        loadRequests(filter);
                      }}
                    />
                  ) : rejectingId === req.id ? (
                    <div className="flex flex-col gap-2">
                      <input
                        autoFocus
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder={t("admin.reasonPlaceholder")}
                        className="w-full px-2.5 py-1.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-[10px] placeholder-slate-600 focus:outline-none focus:border-danger/40 transition-colors"
                      />
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            setRejectingId(null);
                            setRejectReason("");
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-white/5 text-slate-400 font-black text-[9px] uppercase tracking-widest hover:bg-white/10 transition-all"
                        >
                          {t("common.cancel")}
                        </button>
                        <button
                          disabled={!!actioning}
                          onClick={() => handleReject(req.id)}
                          className="flex-1 py-1.5 rounded-lg bg-danger/10 text-danger border border-danger/20 font-black text-[9px] uppercase tracking-widest hover:bg-danger hover:text-white transition-all disabled:opacity-30"
                        >
                          {t("common.confirm")}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-1.5">
                      <button
                        disabled={!!actioning}
                        onClick={() => handleApprove(req.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-accent/10 text-accent border border-accent/20 font-black text-[9px] uppercase tracking-widest hover:bg-accent hover:text-white transition-all disabled:opacity-30"
                      >
                        <CheckCircle2 size={10} />
                        {t("admin.approve")}
                      </button>
                      <button
                        disabled={!!actioning}
                        onClick={() => setRejectingId(req.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-danger/10 text-danger border border-danger/20 font-black text-[9px] uppercase tracking-widest hover:bg-danger hover:text-white transition-all disabled:opacity-30"
                      >
                        <XCircle size={10} />
                        {t("admin.reject")}
                      </button>
                      <button
                        disabled={!!actioning}
                        onClick={() => setEditingId(req.id)}
                        className="flex items-center justify-center px-2.5 py-1.5 rounded-lg bg-white/5 text-slate-400 border border-white/[0.06] font-black text-[9px] uppercase tracking-widest hover:bg-primary/10 hover:text-primary hover:border-primary/20 transition-all disabled:opacity-30"
                        title={t("admin.editBeforeApprove")}
                      >
                        <Pencil size={10} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRequestsPanel;
