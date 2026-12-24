/**
 * The one z-index scale. Overlays that cover the app must come from here so a
 * sheet opened from a modal always lands above it.
 */
export const Z = {
  /** Sticky bars inside a page. */
  sticky: "z-30",
  /** Mobile sidebar backdrop and chat backdrop. */
  backdrop: "z-40",
  /** Sidebar and chat drawers. */
  drawer: "z-50",
  /** Modal dialogs. */
  modal: "z-[100]",
  /** A dialog opened from another dialog (exercise sheet from a day). */
  stackedModal: "z-[110]",
  /** Onboarding spotlight. */
  onboarding: "z-[200]",
  /** Toasts: above everything. */
  toast: "z-[300]",
} as const;
