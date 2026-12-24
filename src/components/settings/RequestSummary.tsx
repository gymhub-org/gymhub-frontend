import React from "react";
import type { ExerciseRequest } from "../../services/exerciseRequests";
import type { MessageKey } from "../../i18n";
import { useT } from "../../i18n/I18nContext";

interface RequestSummaryProps {
  req: ExerciseRequest;
  /** Label for a muscle request: "new muscle X" while open, "muscle X" once approved. */
  muscleKey: Extract<
    MessageKey,
    "settings.requests.newMuscle" | "settings.requests.muscle"
  >;
  /** Extra muted lines (rejection reason, review date). */
  children?: React.ReactNode;
}

/** Name of a request and the muscle it is about, as shown in every status list. */
const RequestSummary: React.FC<RequestSummaryProps> = ({
  req,
  muscleKey,
  children,
}) => {
  const { t } = useT();
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[10px] font-black text-white truncate">
        {req.exercise_name}
      </span>
      <span className="text-[9px] text-slate-500 truncate">
        {req.type === "exercise"
          ? (req.muscle?.name ?? "—")
          : t(muscleKey, { name: req.muscle_name ?? "—" })}
      </span>
      {children}
    </div>
  );
};

export default RequestSummary;
