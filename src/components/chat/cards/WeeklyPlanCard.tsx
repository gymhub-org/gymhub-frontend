import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { addDays, format, parseISO } from "date-fns";
import { useT } from "../../../i18n/I18nContext";
import { useExercisesQuery } from "../../../hooks/useCachedQueries";
import { displayName, capitalizeFirst } from "../../../services/exercise";
import { workoutService } from "../../../services/workout";
import { toBackendIso } from "../../../features/calendar/domain/time";
import { formatExerciseSets } from "../../../utils/setModel";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import CardShell from "./CardShell";
import { useCardAction } from "./useCardAction";
import type { ChatCard } from "./cardSchema";
import { ChatActions } from "./chatActions";
import type { PlanDay, PlanExercise, WeeklyPlanData } from "./planData";

const toWorkout = (day: PlanDay) => {
  const next = day.end_time <= day.start_time;
  const endDate = next
    ? format(addDays(parseISO(day.date), 1), "yyyy-MM-dd")
    : day.date;
  return {
    title: day.title,
    start_time: toBackendIso(day.date, day.start_time),
    end_time: toBackendIso(endDate, day.end_time),
    exercise_sets: day.exercises.flatMap((exercise) =>
      exercise.sets.map((set) => ({
        exercise_id: exercise.exercise_id,
        is_completed: false,
        ...Object.fromEntries(
          Object.entries(set).filter(([, v]) => typeof v === "number"),
        ),
      })),
    ),
  };
};

const button =
  "min-h-11 px-3 rounded-md font-bold inline-flex items-center justify-center";

const WeeklyPlanCard: React.FC<{ card: ChatCard }> = ({ card }) => {
  const { t, date } = useT();
  const { close, prefill, latestPlanId } = useContext(ChatActions);
  const catalog = useExercisesQuery().data;
  const data = card.data as unknown as WeeklyPlanData;
  const {
    status,
    outcome,
    detail,
    run: add,
  } = useCardAction(card.id, () =>
    workoutService.applyPlan(card.id, data.days.map(toWorkout)),
  );
  const result = outcome?.result;
  const [discarded, setDiscarded] = useState(false);

  const isAdded = !!result || !!card.state?.applied;
  const replaced =
    !isAdded && latestPlanId !== undefined && latestPlanId !== card.id;
  const past = data.days.some((d) => d.date < format(new Date(), "yyyy-MM-dd"));

  /** The muscle of the card, else the catalog's; never one made up here. */
  const muscleOf = (exercise: PlanExercise) => {
    if (exercise.muscle) return capitalizeFirst(exercise.muscle);
    const muscle = catalog?.find((e) => e.id === exercise.exercise_id)?.muscle;
    return muscle ? displayName(muscle) : "";
  };

  const byMuscle = (exercises: PlanExercise[]) => {
    const groups = new Map<string, PlanExercise[]>();
    for (const exercise of exercises) {
      const muscle = muscleOf(exercise);
      groups.set(muscle, [...(groups.get(muscle) ?? []), exercise]);
    }
    return [...groups];
  };

  if (replaced) {
    return (
      <CardShell title={data.title}>
        <p className="font-semibold text-white break-words">{data.title}</p>
        <p className="text-slate-400">{t("chat.card.plan.replaced")}</p>
      </CardShell>
    );
  }

  const missing =
    result?.calendar.connected && result.calendar.failed > 0
      ? result.workouts.filter((w) => !w.google_event_id)
      : [];

  const addedAt =
    outcome?.at ??
    (card.state?.applied_at
      ? parseWorkoutTime(card.state.applied_at)
      : undefined);
  const synced =
    result?.calendar.connected &&
    result.calendar.failed === 0 &&
    result.calendar.synced > 0;

  const actions = isAdded ? (
    <Link
      to={`/calendar?date=${data.days[0].date}`}
      onClick={close}
      className={`${button} text-primary`}
    >
      {t("chat.card.plan.open")}
    </Link>
  ) : discarded ? undefined : (
    <>
      <button
        type="button"
        onClick={add}
        disabled={past || status === "loading"}
        className={`${button} basis-full bg-primary-strong text-white disabled:opacity-50`}
      >
        {status === "loading"
          ? t("chat.card.plan.adding")
          : status === "error"
            ? t("common.retry")
            : t("chat.card.plan.add")}
      </button>
      <button
        type="button"
        onClick={() => prefill(t("chat.card.plan.editPrefix"))}
        className={`${button} flex-1 bg-white/5 text-white`}
      >
        {t("chat.card.plan.edit")}
      </button>
      <button
        type="button"
        onClick={() => setDiscarded(true)}
        className={`${button} flex-1 text-slate-400`}
      >
        {t("chat.card.plan.discard")}
      </button>
    </>
  );

  return (
    <CardShell
      title={data.title}
      busy={status === "loading"}
      actions={actions}
      stickyActions={!isAdded}
    >
      <div className="break-words">
        <h4 className="text-base font-semibold text-white">{data.title}</h4>
        {data.notes && <p className="text-slate-400">{data.notes}</p>}
      </div>
      <div className="divide-y divide-white/5">
        {data.days.map((day, i) => (
          <details key={i} open={i === 0}>
            <summary className="min-h-11 py-2 cursor-pointer break-words">
              <span className="font-semibold text-white">{day.title}</span>
              <span className="block text-slate-400">
                {date(parseISO(day.date), "EEE d MMM")} · {day.start_time}–
                {day.end_time} ·{" "}
                {day.exercises.length === 1
                  ? t("chat.card.plan.countOne")
                  : t("chat.card.plan.count", { n: day.exercises.length })}
              </span>
            </summary>
            <div className="pb-3 space-y-3">
              {byMuscle(day.exercises).map(([muscle, exercises]) => (
                <div key={muscle}>
                  {muscle && (
                    <p className="text-xs font-bold text-slate-400">{muscle}</p>
                  )}
                  <ul>
                    {exercises.map((row, j) => (
                      <li
                        key={j}
                        className="flex flex-wrap justify-between gap-x-3 py-1"
                      >
                        <span className="text-white min-w-0 break-words">
                          {capitalizeFirst(row.name)}
                        </span>
                        <span className="text-slate-400 tabular-nums ml-auto">
                          {formatExerciseSets(row.sets).join(", ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
      <div aria-live="polite">
        {isAdded && (
          <p className="text-white font-semibold">
            {addedAt
              ? t("chat.card.plan.addedOn", {
                  date: date(addedAt, "d MMM yyyy"),
                })
              : t("chat.card.plan.added")}
          </p>
        )}
        {synced && (
          <p className="text-slate-400">{t("chat.card.plan.synced")}</p>
        )}
        {missing.length > 0 && (
          <p className="text-amber-300 break-words">
            {t("chat.card.plan.calendarFailed", {
              list: missing
                .map(
                  (w) =>
                    `${w.title} (${date(parseWorkoutTime(w.start_time), "d MMM")})`,
                )
                .join(", "),
            })}
          </p>
        )}
        {status === "error" && (
          <p className="text-red-300 break-words">
            {t("chat.card.plan.error")}
            {detail && <span className="block">{detail}</span>}
          </p>
        )}
        {!isAdded && past && (
          <p className="text-slate-400">{t("chat.card.plan.past")}</p>
        )}
      </div>
    </CardShell>
  );
};

export default WeeklyPlanCard;
