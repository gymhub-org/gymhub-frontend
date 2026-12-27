import { useId, useState } from "react";
import { Check } from "lucide-react";
import { useT } from "../../../i18n/I18nContext";
import ModalActions from "../../../components/ui/ModalActions";

/** Free notes of a session: read, add, change or clear. */
const SessionNotes: React.FC<{
  notes?: string | null;
  onSave: (notes: string | null) => Promise<boolean>;
}> = ({ notes, onSave }) => {
  const { t } = useT();
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (draft === null) {
    return (
      <div className="mt-3">
        {notes && (
          <p className="text-sm text-slate-300 whitespace-pre-wrap break-words">
            {notes}
          </p>
        )}
        <button
          type="button"
          onClick={() => setDraft(notes ?? "")}
          className="min-h-11 text-sm font-bold text-primary"
        >
          {t(notes ? "calendar.notes.edit" : "calendar.notes.add")}
        </button>
      </div>
    );
  }

  const save = async () => {
    setIsSaving(true);
    if (await onSave(draft.trim() ? draft : null)) setDraft(null);
    setIsSaving(false);
  };

  return (
    <div className="mt-3 space-y-2">
      <label htmlFor={id} className="text-xs font-bold text-slate-400">
        {t("calendar.notes.label")}
      </label>
      <textarea
        id={id}
        value={draft}
        maxLength={2000}
        rows={4}
        onChange={(e) => setDraft(e.target.value)}
        className="w-full bg-black/40 border border-white/10 rounded-md p-3 text-base sm:text-sm text-white focus:outline-none focus:border-primary/50"
      />
      <ModalActions
        onCancel={() => setDraft(null)}
        onConfirm={save}
        confirmLabel={t("common.save")}
        confirmIcon={<Check size={13} />}
        isLoading={isSaving}
      />
    </div>
  );
};

export default SessionNotes;
