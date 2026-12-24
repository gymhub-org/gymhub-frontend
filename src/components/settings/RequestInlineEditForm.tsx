import React, { useState } from "react";
import { Save } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import {
  exerciseRequestService,
  type ExerciseRequest,
} from "../../services/exerciseRequests";
import { useT } from "../../i18n/I18nContext";

interface RequestInlineEditProps {
  req: ExerciseRequest;
  onCancel: () => void;
  onSaved: () => void;
}

const RequestInlineEditForm: React.FC<RequestInlineEditProps> = ({
  req,
  onCancel,
  onSaved,
}) => {
  const { t } = useT();
  const { addToast } = useToast();
  const [exerciseName, setExerciseName] = useState(req.exercise_name);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!exerciseName.trim()) return;
    setSaving(true);
    try {
      await exerciseRequestService.updateRequest(req.id, {
        exercise_name: exerciseName.trim(),
      });
      addToast(t("settings.requests.updated"), "success");
      onSaved();
    } catch (err: any) {
      addToast(
        err.response?.data?.detail || t("settings.requests.updateError"),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 mt-1">
      <input
        type="text"
        value={exerciseName}
        onChange={(e) => setExerciseName(e.target.value)}
        placeholder={t("exercises.request.exerciseName")}
        className="w-full px-2.5 py-1.5 bg-white/[0.03] border border-white/10 rounded-md text-white text-xs placeholder-slate-600 focus:outline-none focus:border-primary/40 transition-colors"
      />
      <div className="flex gap-1.5">
        <button
          onClick={onCancel}
          className="flex-1 py-1.5 rounded-md bg-white/5 text-slate-400 font-bold text-xs tracking-wide hover:bg-white/10 transition-all"
        >
          {t("common.cancel")}
        </button>
        <button
          disabled={saving || !exerciseName.trim()}
          onClick={handleSave}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md bg-primary/10 text-primary border border-primary/20 font-bold text-xs tracking-wide hover:bg-primary hover:text-white transition-all disabled:opacity-30"
        >
          <Save size={9} />
          {saving ? t("common.saving") : t("common.save")}
        </button>
      </div>
    </div>
  );
};

export default RequestInlineEditForm;
