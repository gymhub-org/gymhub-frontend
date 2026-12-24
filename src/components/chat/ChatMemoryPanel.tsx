import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Pencil, Plus, X } from "lucide-react";
import {
  type ChatMemoryItem,
  ChatRequestError,
  ChatServerError,
  deleteMemoryItem,
  getMemories,
  saveMemoryItem,
} from "../../services/chat";
import {
  MEMORY_KEY_MAX_LENGTH,
  MEMORY_VALUE_MAX_LENGTH,
} from "../../constants/chatLimits";
import { useT } from "../../i18n/I18nContext";
import { useToast } from "../../context/ToastContext";
import ConfirmButton from "../ui/ConfirmButton";

interface ChatMemoryPanelProps {
  open: boolean;
  memories: ChatMemoryItem[];
  setMemories: React.Dispatch<React.SetStateAction<ChatMemoryItem[]>>;
}

/** Collapsible list of the facts the assistant remembers, with add/edit/delete. */
const ChatMemoryPanel: React.FC<ChatMemoryPanelProps> = ({
  open,
  memories,
  setMemories,
}) => {
  const { t } = useT();
  const { addToast } = useToast();
  const [memFormOpen, setMemFormOpen] = useState(false);
  const [memFormKey, setMemFormKey] = useState("");
  const [memFormValue, setMemFormValue] = useState("");
  const [memFormSaving, setMemFormSaving] = useState(false);
  const [memFormError, setMemFormError] = useState<string | null>(null);

  // Delete first, then update the view; a failure keeps the item and says so.
  const handleDelete = async (id: string): Promise<boolean> => {
    try {
      await deleteMemoryItem(id);
    } catch {
      addToast(t("chat.memory.deleteError"), "error");
      return false;
    }
    setMemories((prev) => prev.filter((m) => m.id !== id));
    return true;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden border-b border-white/8"
        >
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-400 tracking-wide">
                {t("chat.memory.title")}
              </p>
              <button
                onClick={() => {
                  setMemFormKey("");
                  setMemFormValue("");
                  setMemFormOpen((v) => !v);
                }}
                className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
              >
                <Plus size={12} />
                {t("chat.memory.add")}
              </button>
            </div>

            {/* Add / edit form */}
            <AnimatePresence>
              {memFormOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-1.5 p-2 rounded-md bg-white/5 border border-white/10">
                    <input
                      type="text"
                      placeholder={t("chat.memory.keyPlaceholder")}
                      value={memFormKey}
                      maxLength={MEMORY_KEY_MAX_LENGTH}
                      onChange={(e) =>
                        setMemFormKey(
                          e.target.value.slice(0, MEMORY_KEY_MAX_LENGTH),
                        )
                      }
                      className="input-field text-xs py-1 px-2"
                    />
                    <input
                      type="text"
                      placeholder={t("chat.memory.valuePlaceholder")}
                      value={memFormValue}
                      maxLength={MEMORY_VALUE_MAX_LENGTH}
                      onChange={(e) =>
                        setMemFormValue(
                          e.target.value.slice(0, MEMORY_VALUE_MAX_LENGTH),
                        )
                      }
                      className="input-field text-xs py-1 px-2"
                    />
                    {memFormError && (
                      <p className="text-xs text-red-300">{memFormError}</p>
                    )}
                    <div className="flex gap-1.5 justify-end">
                      <button
                        onClick={() => setMemFormOpen(false)}
                        className="text-xs text-slate-500 hover:text-slate-300 px-2 py-1"
                      >
                        {t("common.cancel")}
                      </button>
                      <button
                        disabled={
                          !memFormKey.trim() ||
                          !memFormValue.trim() ||
                          memFormSaving
                        }
                        onClick={async () => {
                          if (!memFormKey.trim() || !memFormValue.trim())
                            return;
                          setMemFormSaving(true);
                          setMemFormError(null);
                          try {
                            await saveMemoryItem(memFormKey, memFormValue);
                            const updated = await getMemories();
                            setMemories(updated);
                            setMemFormOpen(false);
                          } catch (err) {
                            // Keep the form open with the typed values.
                            setMemFormError(
                              err instanceof ChatRequestError
                                ? t(err.messageKey, err.vars)
                                : err instanceof ChatServerError
                                  ? err.message
                                  : t("chat.memory.saveError"),
                            );
                          } finally {
                            setMemFormSaving(false);
                          }
                        }}
                        className="flex items-center gap-1 text-xs btn-primary px-2 py-1 rounded-md disabled:opacity-40"
                      >
                        {memFormSaving ? (
                          <Loader2 size={10} className="animate-spin" />
                        ) : (
                          <Check size={10} />
                        )}
                        {t("common.save")}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {memories.length === 0 ? (
              <p className="text-xs text-slate-600 italic">
                {t("chat.memory.empty")}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {memories.map((mem) => (
                  <span
                    key={mem.id}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-slate-300"
                  >
                    <span className="text-primary font-medium">{mem.key}:</span>
                    {""}
                    {mem.value}
                    <button
                      onClick={() => {
                        setMemFormKey(mem.key);
                        setMemFormValue(mem.value);
                        setMemFormOpen(true);
                      }}
                      className="ml-0.5 text-slate-600 hover:text-primary transition-colors"
                      aria-label={t("chat.memory.edit", {
                        key: mem.key,
                      })}
                    >
                      <Pencil size={10} />
                    </button>
                    <ConfirmButton
                      popover
                      message={t("chat.memory.deleteConfirm")}
                      onConfirm={() => handleDelete(mem.id)}
                      triggerLabel={t("chat.memory.delete", { key: mem.key })}
                      triggerClassName="text-slate-600 hover:text-red-400 transition-colors"
                    >
                      <X size={10} />
                    </ConfirmButton>
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatMemoryPanel;
