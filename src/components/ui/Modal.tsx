import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Z } from "../../constants/zIndex";

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** The shared look of a calendar dialog; each one adds its width and scroll. */
export const MODAL_PANEL =
  "bg-surface rounded-t-lg sm:rounded-lg border border-white/10 shadow-lg w-full max-h-[90vh]";

/** Open modals, oldest first: only the last one reacts to Escape and Tab. */
const openStack: symbol[] = [];

interface ModalProps {
  onClose: () => void;
  /** Id of the element that names the dialog (its title). */
  labelledBy?: string;
  /** Use when there is no visible title to point `labelledBy` at. */
  ariaLabel?: string;
  /** "stacked" sits above a normal modal (a sheet opened from a dialog). */
  layer?: "modal" | "stacked";
  /** "sheet": bottom sheet on mobile; "center": always centered. */
  placement?: "sheet" | "center";
  backdropClassName?: string;
  /** Classes of the dialog panel itself (size, background, scrolling). */
  panelClassName: string;
  children: React.ReactNode;
}

/**
 * Accessible dialog: role="dialog" and aria-modal, named by `labelledBy`,
 * closes on Escape or a backdrop click, keeps Tab inside the panel and gives
 * the focus back to whatever had it before. Rendered in a portal so no parent
 * stacking context can put it behind something. Mount it inside
 * `AnimatePresence` when it should animate out.
 */
const Modal: React.FC<ModalProps> = ({
  onClose,
  labelledBy,
  ariaLabel,
  layer = "modal",
  placement = "sheet",
  backdropClassName = "bg-black/80",
  panelClassName,
  children,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const id = Symbol("modal");
    openStack.push(id);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (openStack[openStack.length - 1] !== id) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === firstItem || active === panel)) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && active === lastItem) {
        e.preventDefault();
        firstItem.focus();
      } else if (!panel.contains(active)) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    // Capture phase: a dialog on top handles Escape before any drawer below.
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      const at = openStack.indexOf(id);
      if (at >= 0) openStack.splice(at, 1);
      previouslyFocused?.focus?.();
    };
  }, []);

  const layout =
    placement === "sheet"
      ? "items-end sm:items-center p-0 sm:p-4"
      : "items-center p-4";

  return createPortal(
    <div
      className={`fixed inset-0 ${layer === "stacked" ? Z.stackedModal : Z.modal} flex justify-center ${layout}`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className={`absolute inset-0 backdrop-blur-sm ${backdropClassName}`}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : ariaLabel}
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`relative z-10 outline-none ${panelClassName}`}
      >
        {children}
      </motion.div>
    </div>,
    document.body,
  );
};

export default Modal;
