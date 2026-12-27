import React from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../../../i18n/I18nContext";

interface Props {
  reconnectRequired?: boolean;
  onNavigate?: () => void;
}

const NotConnectedState: React.FC<Props> = ({
  onNavigate,
  reconnectRequired = false,
}) => {
  const { t } = useT();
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
      <p className="text-white text-xl font-bold">
        {reconnectRequired
          ? t("health.notConnected.reconnectTitle")
          : t("health.notConnected.title")}
      </p>
      <p className="text-subtle text-sm">
        {reconnectRequired
          ? t("health.notConnected.reconnectBody")
          : t("health.notConnected.body")}
      </p>
      <button
        onClick={handleClick}
        className="px-5 py-2.5 bg-primary-strong text-white font-bold rounded-md text-sm hover:bg-primary-strong transition-colors"
      >
        {reconnectRequired
          ? t("health.notConnected.reconnectCta")
          : t("health.notConnected.cta")}
      </button>
    </div>
  );
};

export default NotConnectedState;
