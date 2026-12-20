import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { healthErrorMessage } from "../utils/healthReasons";

const linkClass =
  "px-5 py-2.5 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/80 transition-colors";

/** Landing page after a successful Google Health consent (`/health-success`). */
export const HealthSuccess: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
    <CheckCircle2 size={40} className="text-accent" />
    <p className="text-white text-xl font-black">Google Health conectado</p>
    <p className="text-slate-500 text-sm max-w-sm">
      Tus datos de salud empezarán a sincronizarse al abrir el panel de salud.
    </p>
    <Link to="/salud" className={linkClass}>
      Ir a Salud →
    </Link>
  </div>
);

/** Landing page after a failed consent (`/health-error?reason=<CODE>`). */
export const HealthError: React.FC = () => {
  const [params] = useSearchParams();
  const message = healthErrorMessage(params.get("reason"));
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center"
    >
      <AlertCircle size={40} className="text-danger" />
      <p className="text-white text-xl font-black">
        No se pudo conectar Google Health
      </p>
      <p className="text-slate-500 text-sm max-w-sm">{message}</p>
      <Link to="/settings" className={linkClass}>
        Volver a Ajustes →
      </Link>
    </div>
  );
};
