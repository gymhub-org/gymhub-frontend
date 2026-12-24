import React, { useState } from "react";
import { Save, X } from "lucide-react";
import MuscleSelect from "../exercises/MuscleSelect";
import { useT } from "../../i18n/I18nContext";
import { useToast } from "../../context/ToastContext";
import type { Muscle } from "../../services/exercise";
import {
  exerciseRequestService,
  type ExerciseRequest,
} from "../../services/exerciseRequests";

// ─── Admin Inline Edit Form ───────────────────────────────────────────────────

interface AdminEditFormProps {
  req: ExerciseRequest;
  muscles: Muscle[];
  onCancel: () => void;
  onSaved: () => void;
}

const AdminEditForm: React.FC<AdminEditFormProps> = ({
  req,
  muscles,
  onCancel,
  onSaved,
}) => {
  const { t } = useT();
  const { addToast } = useToast();
  const [exerciseName, setExerciseName] = useState(req.exercise_name);
  const [muscleId, setMuscleId] = useState(req.muscle_id ?? "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!exerciseName.trim()) return;
    setSaving(true);
    try {
      await exerciseRequestService.adminEditRequest(req.id, {
        exercise_name: exerciseName.trim(),
        ...(req.type === "exercise" && muscleId ? { muscle_id: muscleId } : {}),
      });
      addToast(t("settings.requests.updated"), "success");
      onSaved();
    } catch (err: any) {
      addToast(err.response?.data?.detail || t("admin.editError"), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 pt-1 border-t border-white/[0.05]">
      <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.15em]">
        {t("admin.editBeforeApprove")}
      </p>
      <input
        type="text"
        value={exerciseName}
        onChange={(e) => setExerciseName(e.target.value)}
        className="w-full px-2.5 py-1.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-[10px] placeholder-slate-600 focus:outline-none focus:border-primary/40 transition-colors"
      />
      {req.type === "exercise" && muscles.length > 0 && (
        <MuscleSelect
          size="sm"
          placeholder={t("admin.selectMuscle")}
          muscles={muscles}
          value={muscleId}
          onChange={setMuscleId}
        />
      )}
      <div className="flex gap-1.5">
        <button
          onClick={onCancel}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/5 text-slate-400 font-black text-[9px] uppercase tracking-widest hover:bg-white/10 transition-all"
        >
          <X size={9} />
          {t("common.cancel")}
        </button>
        <button
          disabled={saving || !exerciseName.trim()}
          onClick={handleSave}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20 font-black text-[9px] uppercase tracking-widest hover:bg-primary hover:text-white transition-all disabled:opacity-30"
        >
          <Save size={9} />
          {saving ? t("common.saving") : t("common.save")}
        </button>
      </div>
    </div>
  );
};

export default AdminEditForm;
