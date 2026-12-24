import React, { useState } from "react";
import { Languages } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { LOCALES, authService, type Locale } from "../../services/auth";

const LOCALE_NAMES: Record<Locale, string> = {
  es: "Español",
  en: "English",
};

/**
 * Language selector. The saved choice is read back from the server profile
 * (`user.locale`), so what the select shows is what is stored.
 */
const LanguageSection: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);

  const change = async (value: string) => {
    if (!(LOCALES as readonly string[]).includes(value)) return;
    setSaving(true);
    try {
      await authService.setLocale(value as Locale);
      await refreshUser();
      addToast("Idioma actualizado", "success");
    } catch {
      addToast("Error al guardar el idioma", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="glass-card p-5 flex items-center gap-3">
      <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center border border-primary/20 shrink-0">
        <Languages size={18} />
      </div>
      <label
        htmlFor="language-select"
        className="text-sm font-black text-white uppercase tracking-tighter"
      >
        Idioma
      </label>
      <select
        id="language-select"
        value={user?.locale ?? ""}
        disabled={saving}
        onChange={(e) => change(e.target.value)}
        className="ml-auto bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-black text-white focus:outline-none focus:border-primary/50 disabled:opacity-50"
      >
        {!user?.locale && (
          <option value="" disabled className="bg-surface">
            Elegir idioma
          </option>
        )}
        {LOCALES.map((l) => (
          <option key={l} value={l} className="bg-surface text-white">
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </section>
  );
};

export default LanguageSection;
