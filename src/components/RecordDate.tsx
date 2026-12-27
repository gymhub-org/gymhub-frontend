import React from "react";
import { format, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { useT } from "../i18n/I18nContext";

/** When a record was set, linking to that day in the calendar. */
const RecordDate: React.FC<{ date: string; onFollow?: () => void }> = ({
  date,
  onFollow,
}) => {
  const i18n = useT();
  const day = parseISO(date);
  return (
    <Link
      to={`/calendar?date=${format(day, "yyyy-MM-dd")}`}
      onClick={onFollow}
      className="text-primary underline"
    >
      {i18n.date(day, "PP")}
    </Link>
  );
};

export default RecordDate;
