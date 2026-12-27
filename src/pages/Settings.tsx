import React from "react";
import { useAuth } from "../context/AuthContext";
import { useT } from "../i18n/I18nContext";
import ProfileSection from "../components/settings/ProfileSection";
import GoogleCalendarSection from "../components/settings/GoogleCalendarSection";
import HealthConnectionSection from "../components/settings/HealthConnectionSection";
import AdminPanel from "../components/settings/AdminPanel";
import ExerciseRequestSection from "../components/settings/ExerciseRequestSection";
import FeedbackSection from "../components/settings/FeedbackSection";
import DataSection from "../components/settings/DataSection";
import LanguageSection from "../components/settings/LanguageSection";
import ConsentsSection from "../components/settings/ConsentsSection";

const Settings: React.FC = () => {
  const { user } = useAuth();
  const { t } = useT();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-white tracking-tight">
          {t("settings.title")}
        </h1>
        <p className="text-slate-500 font-bold text-xs tracking-wide mt-2">
          {t("settings.subtitle")}
        </p>
      </div>

      <ProfileSection />

      <LanguageSection />

      {/* Integrations — compact row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GoogleCalendarSection />
        <HealthConnectionSection />
      </div>

      <ConsentsSection />

      {/* Exercise requests — non-root only */}
      {user?.is_root !== 1 && <ExerciseRequestSection />}

      {/* Feedback — non-root only */}
      {user?.is_root !== 1 && <FeedbackSection />}

      <DataSection />

      {/* Admin panel — root only */}
      {user?.is_root === 1 && <AdminPanel />}
    </div>
  );
};

export default Settings;
