import { useEffect, useState } from "react";
import { useT } from "../../../i18n/I18nContext";
import { displayName, exerciseService } from "../../../services/exercise";
import { muscleLabel } from "../exerciseInfoLabels";

/**
 * Muscle names in the user's language, keyed by muscle id. The exercise lists
 * only embed the stored muscle name, so the localized one comes from
 * `GET /muscles`. Until that answers (or when it fails) callers fall back to
 * the name they already have.
 */
export function useMuscleLabels(): Record<string, string> {
  const { t } = useT();
  const [labels, setLabels] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    exerciseService
      .getMuscles()
      .then((muscles) => {
        if (cancelled) return;
        setLabels(
          Object.fromEntries(
            muscles.map((m) => [
              m.id,
              m.slug ? muscleLabel(t, m.slug, m.display_name) : displayName(m),
            ]),
          ),
        );
      })
      // Non-critical: the stored names are still shown.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [t]);

  return labels;
}
