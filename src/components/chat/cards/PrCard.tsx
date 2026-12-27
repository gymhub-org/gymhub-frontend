import { parseISO } from "date-fns";
import { useT } from "../../../i18n/I18nContext";
import CardShell from "./CardShell";
import { capitalizeFirst } from "../../../services/exercise";
import type { ChatCard } from "./cardSchema";
import type { PrData } from "./smallData";

const PrCard: React.FC<{ card: ChatCard }> = ({ card }) => {
  const { t, date, number } = useT();
  const data = card.data as unknown as PrData;
  const day = (iso: string) => date(parseISO(iso), "PP");
  return (
    <CardShell title={capitalizeFirst(data.name)}>
      <h4 className="text-base font-semibold text-white break-words">
        {capitalizeFirst(data.name)}
      </h4>
      <p className="text-2xl font-bold text-white">
        {`${number(data.value)} ${data.unit}`}
      </p>
      <p className="text-slate-400">{day(data.achieved_at)}</p>
      {data.previous && (
        <p className="text-slate-400">
          {t("chat.card.pr.previous", {
            value: `${number(data.previous.value)} ${data.unit}`,
            date: day(data.previous.achieved_at),
          })}
        </p>
      )}
    </CardShell>
  );
};

export default PrCard;
