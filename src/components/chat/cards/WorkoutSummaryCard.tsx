import { useContext } from "react";
import { Link } from "react-router-dom";
import { parseISO } from "date-fns";
import { useT } from "../../../i18n/I18nContext";
import CardShell from "./CardShell";
import { capitalizeFirst } from "../../../services/exercise";
import type { ChatCard } from "./cardSchema";
import { ChatActions } from "./chatActions";
import type { WorkoutSummaryData } from "./smallData";

const WorkoutSummaryCard: React.FC<{ card: ChatCard }> = ({ card }) => {
  const { t, date, number } = useT();
  const { close } = useContext(ChatActions);
  const data = card.data as unknown as WorkoutSummaryData;
  const facts = [
    date(parseISO(data.date), "PP"),
    data.duration_min ? `${number(data.duration_min)} min` : "",
    data.volume_kg ? `${number(data.volume_kg)} kg` : "",
  ].filter(Boolean);
  return (
    <CardShell
      title={data.title}
      actions={
        <Link
          to={`/calendar?date=${data.date}`}
          onClick={close}
          className="min-h-11 inline-flex items-center font-bold text-primary"
        >
          {t("chat.card.summary.open")}
        </Link>
      }
    >
      <div>
        <h4 className="text-base font-semibold text-white">{data.title}</h4>
        <p className="text-slate-400">{facts.join(" · ")}</p>
      </div>
      <ul className="divide-y divide-white/5">
        {data.exercises.map((row, i) => (
          <li
            key={i}
            className="flex flex-wrap justify-between gap-x-3 py-2 break-words"
          >
            <span className="text-white min-w-0">
              {capitalizeFirst(row.name)}
              {row.is_pr && (
                <span className="ml-2 text-xs font-bold text-primary">
                  {t("chat.card.summary.record")}
                </span>
              )}
            </span>
            <span className="text-slate-400 ml-auto text-right">
              {row.sets_text}
            </span>
          </li>
        ))}
      </ul>
    </CardShell>
  );
};

export default WorkoutSummaryCard;
