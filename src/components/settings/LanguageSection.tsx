import React, { useState } from "react";
import { Languages } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";
import { LOCALE_DEFINITIONS, isLocale } from "../../i18n/registry";
import { authService } from "../../services/auth";

/**
 * Language selector. The saved choice is read back from the server profile
 * (`user.locale`), so what the select shows is what is stored.
 */
const LanguageSection: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const [saving, setSaving] = useState(false);

  const change = async (value: string) => {
    if (!isLocale(value)) return;
    setSaving(true);
    try {
      await authService.setLocale(value);
      await refreshUser();
      addToast(t("language.saved"), "success");
    } catch {
      addToast(t("language.error"), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="glass-card p-5 flex items-center gap-3">
      <div className="w-9 h-9 bg-primary/10 text-primary rounded-md flex items-center justify-center border border-primary/20 shrink-0">
        <Languages size={18} />
      </div>
      <label
        htmlFor="language-select"
        className="text-sm font-bold text-white tracking-tighter"
      >
        {t("language.label")}
      </label>
      <select
        id="language-select"
        value={user?.locale ?? ""}
        disabled={saving}
        onChange={(e) => change(e.target.value)}
        className="ml-auto bg-white/5 border border-white/10 rounded-md px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-primary/50 disabled:opacity-50"
      >
        {!user?.locale && (
          <option value="" disabled className="bg-surface">
            {t("language.choose")}
          </option>
        )}
        {LOCALE_DEFINITIONS.map(({ code, nativeName }) => (
          <option key={code} value={code} className="bg-surface text-white">
            {nativeName}
          </option>
        ))}
      </select>
    </section>
  );
};

export default LanguageSection;
