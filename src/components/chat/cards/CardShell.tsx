import type { ReactNode } from "react";

interface CardShellProps {
  /** Accessible name of the card. */
  title: string;
  children: ReactNode;
  /** Buttons of the card, in their own row. */
  actions?: ReactNode;
  /** An action of the card is running. */
  busy?: boolean;
  /** Keeps the buttons on screen while a long card scrolls. */
  stickyActions?: boolean;
}

/** The frame every card shares: one flat surface, an accessible group, an action row. */
const CardShell: React.FC<CardShellProps> = ({
  title,
  children,
  actions,
  busy,
  stickyActions,
}) => (
  <section
    role="group"
    aria-label={title}
    aria-busy={busy || undefined}
    className="glass-card mr-auto w-full space-y-4 p-4 text-sm text-slate-200"
  >
    {children}
    {actions && (
      <div
        className={`flex flex-wrap gap-2 ${stickyActions ? "sticky bottom-0 -mx-4 -mb-4 px-4 py-3 bg-surface border-t border-white/10 rounded-b-lg" : ""}`}
      >
        {actions}
      </div>
    )}
  </section>
);

export default CardShell;
