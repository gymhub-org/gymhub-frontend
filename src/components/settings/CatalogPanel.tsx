import React from "react";
import ExerciseSearch from "../exercises/ExerciseSearch";
import { useExerciseModal } from "../../context/ExerciseModalContext";
import { useT } from "../../i18n/I18nContext";
import { displayName } from "../../services/exercise";

/**
 * Read-only view of the exercise catalog for the admin panel. The library is
 * the standard catalog, so there is no manual create, rename or delete here:
 * new names come in through requests, and duplicates are merged from the
 * "standardize" and "pending mapping" tabs.
 */
const CatalogPanel: React.FC = () => {
  const { t } = useT();
  const { openExerciseModal } = useExerciseModal();
  return (
    <div className="space-y-3">
      <p className="text-[10px] text-slate-500 leading-snug">
        {t("admin.catalog.hint")}
      </p>
      <ExerciseSearch
        listClassName="max-h-96"
        onSelect={(hit) =>
          openExerciseModal({
            id: hit.id,
            name: displayName(hit),
            muscleName: hit.muscle ? displayName(hit.muscle) : undefined,
          })
        }
      />
    </div>
  );
};

export default CatalogPanel;
