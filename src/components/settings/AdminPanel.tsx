import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DatabaseZap,
  Dumbbell,
  GitMerge,
  Inbox,
  MessageSquare,
  Shield,
} from "lucide-react";
import CatalogPanel from "./CatalogPanel";
import DataResetPanel from "./DataResetPanel";
import FeedbackPanel from "./FeedbackPanel";
import PendingMappingPanel from "./PendingMappingPanel";
import { useT } from "../../i18n/I18nContext";
import { StandardizeExercisesContent } from "../../pages/StandardizeExercises";
import { exerciseRequestService } from "../../services/exerciseRequests";
import AdminRequestsPanel from "./AdminRequestsPanel";

// ─── Admin Panel ──────────────────────────────────────────────────────────────

type AdminTab =
  | "biblioteca"
  | "estandarizar"
  | "pendientes"
  | "solicitudes"
  | "datos"
  | "feedback";

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>("biblioteca");
  const [pendingCount, setPendingCount] = useState(0);
  const { t } = useT();

  useEffect(() => {
    exerciseRequestService
      .getAllRequests("pending")
      .then((r) => setPendingCount(r.length))
      // The badge is a hint: without the count the panel still works.
      .catch(() => {});
  }, []);

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "biblioteca",
      label: t("admin.tab.library"),
      icon: <Dumbbell size={11} />,
    },
    {
      id: "estandarizar",
      label: t("admin.tab.standardize"),
      icon: <GitMerge size={11} />,
    },
    { id: "pendientes", label: t("pending.tab"), icon: <Inbox size={11} /> },
    {
      id: "solicitudes",
      label: t("admin.tab.requests"),
      icon: (
        <span className="relative flex items-center">
          <Inbox size={11} />
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-2 w-3 h-3 bg-danger-strong text-white rounded-full text-xs font-bold flex items-center justify-center leading-none">
              {pendingCount > 9 ? "9+" : pendingCount}
            </span>
          )}
        </span>
      ),
    },
    {
      id: "datos",
      label: t("admin.tab.data"),
      icon: <DatabaseZap size={11} />,
    },
    {
      id: "feedback",
      label: t("admin.tab.feedback"),
      icon: <MessageSquare size={11} />,
    },
  ];

  return (
    <section className="glass-card p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-danger/10 text-red-300 rounded-md flex items-center justify-center border border-danger/20 shrink-0">
          <Shield size={18} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white tracking-tighter">
            {t("admin.title")}
          </h3>
          <p className="text-xs text-subtle leading-snug mt-0.5">
            {t("admin.subtitle")}
          </p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 bg-black/30 rounded-lg border border-white/[0.05] overflow-x-auto scrollbar-none">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-bold tracking-wide whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-primary-strong text-white shadow-lg "
                : "text-subtle hover:text-slate-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
        >
          {activeTab === "biblioteca" && <CatalogPanel />}
          {activeTab === "estandarizar" && <StandardizeExercisesContent />}
          {activeTab === "pendientes" && <PendingMappingPanel />}
          {activeTab === "solicitudes" && <AdminRequestsPanel />}
          {activeTab === "datos" && <DataResetPanel />}
          {activeTab === "feedback" && <FeedbackPanel />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default AdminPanel;
