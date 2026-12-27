import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  LogOut,
  Mail,
  RefreshCw,
  Ruler,
  Save,
  Shield,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { authService } from "../../services/auth";
import { safeImageUrl } from "../../utils/url";
import { useT } from "../../i18n/I18nContext";

/** Avatar, name, badges, height and logout. */
const ProfileSection: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const [heightInput, setHeightInput] = useState("");
  const [heightSaving, setHeightSaving] = useState(false);

  useEffect(() => {
    if (user?.height_cm != null) setHeightInput(String(user.height_cm));
  }, [user?.height_cm]);

  const handleSaveHeight = async () => {
    const val = parseFloat(heightInput);
    if (isNaN(val) || val < 50 || val > 300) {
      addToast(t("settings.height.invalid"), "error");
      return;
    }
    setHeightSaving(true);
    try {
      await authService.updateProfile({ height_cm: val });
      await refreshUser();
      addToast(t("settings.height.saved"), "success");
    } catch {
      addToast(t("settings.height.error"), "error");
    } finally {
      setHeightSaving(false);
    }
  };

  return (
    <section className="glass-card p-8 relative overflow-hidden group">
      <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
        <div className="relative">
          {safeImageUrl(user?.picture_url) ? (
            <img
              src={safeImageUrl(user?.picture_url)}
              alt={user?.name}
              className="w-20 h-20 rounded-lg shadow-lg border-4 border-white/5"
            />
          ) : (
            <div className="w-20 h-20 bg-primary-strong text-white rounded-lg flex items-center justify-center text-3xl font-bold shadow-lg">
              {user?.name?.charAt(0)}
            </div>
          )}
          <div className="absolute -bottom-2 -right-2 bg-accent-strong border-4 border-[#0f172a] w-7 h-7 rounded-full flex items-center justify-center text-white shadow-lg">
            <CheckCircle2 size={14} />
          </div>
        </div>

        <div className="text-center md:text-left flex-1 space-y-3">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {user?.name}
          </h2>
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            <span className="px-3 py-1 bg-white/5 text-xs font-bold text-slate-400 rounded-md border border-white/5 tracking-wide flex items-center gap-2">
              <Mail size={11} />
              {user?.email}
            </span>
            {user?.is_root === 1 && (
              <span className="px-3 py-1 bg-danger/10 text-xs font-bold text-red-300 rounded-md border border-danger/20 tracking-wide flex items-center gap-2">
                <Shield size={11} />
                {t("settings.admin")}
              </span>
            )}
          </div>

          {/* Height field */}
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-md px-2 py-1.5">
              <Ruler size={13} className="text-subtle shrink-0" />
              <input
                type="number"
                min={50}
                max={300}
                placeholder={t("settings.height.placeholder")}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="w-16 bg-transparent text-xs text-white font-bold outline-none placeholder:text-subtle"
              />
              <span className="text-xs text-subtle font-bold">cm</span>
            </div>
            <button
              onClick={handleSaveHeight}
              disabled={heightSaving || !heightInput}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide hover:bg-primary hover:text-white transition-all disabled:opacity-40"
            >
              {heightSaving ? (
                <RefreshCw size={11} className="animate-spin" />
              ) : (
                <Save size={11} />
              )}
              {t("common.save")}
            </button>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-5 py-3 rounded-md bg-danger/10 text-red-300 border border-danger/20 hover:bg-danger hover:text-white transition-all font-bold text-xs tracking-wide shrink-0"
        >
          <LogOut size={14} />
          {t("settings.logout")}
        </button>
      </div>
    </section>
  );
};

export default ProfileSection;
