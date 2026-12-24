import React, { useState } from "react";
import { Plus, RefreshCw } from "lucide-react";

interface Props {
  /** Creates the calendar and makes it the active one; rejects on failure. */
  onCreate: (name: string) => Promise<void>;
}

/** Inline "create a new calendar" option of the Settings Calendar section. */
const CreateCalendarForm: React.FC<Props> = ({ onCreate }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("GymHub");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Escribe un nombre para el calendario");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onCreate(trimmed);
      setOpen(false);
    } catch {
      setError("No se pudo crear el calendario. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 text-[10px] font-black text-slate-500 hover:text-primary transition-colors uppercase tracking-widest"
      >
        <Plus size={11} />
        Crear calendario nuevo
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          aria-label="Nombre del calendario"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          disabled={busy}
          className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50"
        />
        <button
          onClick={submit}
          disabled={busy}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-wider disabled:opacity-40"
        >
          {busy && <RefreshCw size={11} className="animate-spin" />}
          Crear
        </button>
        <button
          onClick={() => setOpen(false)}
          disabled={busy}
          className="text-[10px] font-black text-slate-500 hover:text-white"
        >
          Cancelar
        </button>
      </div>
      {error && <p className="text-[10px] font-bold text-red-400">{error}</p>}
    </div>
  );
};

export default CreateCalendarForm;
