import { useT } from "../../../i18n/I18nContext";
import CardShell from "./CardShell";

/** What an unknown kind or a newer version shows: the message text around it still reads on its own. */
const CardFallback: React.FC = () => {
  const { t } = useT();
  return (
    <CardShell title={t("chat.card.fallbackTitle")}>
      <p className="text-slate-400">{t("chat.card.unsupported")}</p>
    </CardShell>
  );
};

export default CardFallback;
