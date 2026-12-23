import React from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  reconnectRequired?: boolean;
  onNavigate?: () => void;
}

const NotConnectedState: React.FC<Props> = ({
  onNavigate,
  reconnectRequired = false,
}) => {
  const navigate = useNavigate();

  const handleClick = (): void => {
    if (onNavigate) {
      onNavigate();
    } else {
      navigate("/settings");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <p className="text-white text-xl font-black">
        {reconnectRequired
          ? "Reconecta Google Health"
          : "Google Health no conectado"}
      </p>
      <p className="text-slate-500 text-sm">
        {reconnectRequired
          ? "Tu conexión anterior ya no es válida. Vuelve a conectar Google Health para ver tus datos de salud."
          : "Conecta Google Health para ver tus datos de salud."}
      </p>
      <button
        onClick={handleClick}
        className="px-5 py-2.5 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/80 transition-colors"
      >
        {reconnectRequired ? "Reconectar en Ajustes →" : "Ir a Ajustes →"}
      </button>
    </div>
  );
};

export default NotConnectedState;
