import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { healthErrorMessage } from "../utils/healthReasons";
import { useT } from "../i18n/I18nContext";

const linkClass =
  "px-5 py-2.5 bg-primary-strong text-white font-bold rounded-md text-sm hover:bg-primary-strong transition-colors";

/** Landing page after a successful Google Health consent (`/health-success`). */
export const HealthSuccess: React.FC = () => {
  const { t } = useT();
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
      <CheckCircle2 size={40} className="text-accent" />
      <p className="text-white text-xl font-bold">
        {t("healthResult.connected")}
      </p>
      <p className="text-subtle text-sm max-w-sm">
        {t("healthResult.connectedBody")}
      </p>
      <Link to="/salud" className={linkClass}>
        {t("healthResult.goHealth")}
      </Link>
    </div>
  );
};

/** Landing page after a failed consent (`/health-error?reason=<CODE>`). */
export const HealthError: React.FC = () => {
  const { t } = useT();
  const [params] = useSearchParams();
  const message = healthErrorMessage(params.get("reason"), t);
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center"
    >
      <AlertCircle size={40} className="text-danger" />
      <p className="text-white text-xl font-bold">{t("healthResult.failed")}</p>
      <p className="text-subtle text-sm max-w-sm">{message}</p>
      <Link to="/settings" className={linkClass}>
        {t("healthResult.backSettings")}
      </Link>
    </div>
  );
};
