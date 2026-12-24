import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import DayDetailModal from "./DayDetailModal";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import type { Workout } from "../../services/workout";
import type { WorkoutEditControls } from "./hooks/useWorkoutEdit";

const past = {
  id: "w1",
  title: "Pecho",
  start_time: "2020-03-02T10:00:00",
  end_time: "2020-03-02T11:00:00",
  google_event_id: "g1",
  health_data: null,
  exercise_sets: [],
} as unknown as Workout;

const makeEdit = (over: Partial<WorkoutEditControls> = {}) =>
  ({
    editingWorkoutId: null,
    draftSets: [],
    isSaving: false,
    enterEditMode: vi.fn(),
    cancelEdit: vi.fn(),
    saveEdit: vi.fn(),
    setDraftSets: vi.fn(),
    ...over,
  }) as WorkoutEditControls;

const show = (
  edit = makeEdit(),
  handlers: { onDelete?: () => Promise<void>; onClose?: () => void } = {},
) => {
  const onClose = handlers.onClose ?? vi.fn();
  const onDelete = handlers.onDelete ?? vi.fn().mockResolvedValue(undefined);
  render(
    <StaticI18nProvider locale="es">
      <DayDetailModal
        selectedDay={{ date: new Date(2020, 2, 2), workouts: [past] }}
        edit={edit}
        onClose={onClose}
        onDelete={onDelete}
        onUpdateTime={vi.fn().mockResolvedValue(undefined)}
      />
    </StaticI18nProvider>,
  );
  return { edit, onClose, onDelete };
};

describe("DayDetailModal", () => {
  it("is an accessible dialog named after the session and closes on Escape", () => {
    const { onClose } = show();
    const dialog = screen.getByRole("dialog", { name: "Pecho" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("shows the day's workout and its source badges", () => {
    show();
    screen.getByText("Pecho");
    screen.getByText("Calendario");
  });

  it("hands the workout to the edit controls when the pencil is pressed", () => {
    const { edit } = show();
    fireEvent.click(screen.getByTitle("Editar ejercicios"));
    expect(edit.enterEditMode).toHaveBeenCalledWith(past);
  });

  it("saves and cancels through the edit controls while editing", () => {
    const edit = makeEdit({ editingWorkoutId: "w1" });
    show(edit);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(edit.saveEdit).toHaveBeenCalledWith(past);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(edit.cancelEdit).toHaveBeenCalled();
  });

  it("asks for confirmation before deleting, then deletes", async () => {
    const { onDelete } = show();
    fireEvent.click(screen.getByTitle("Eliminar"));
    expect(onDelete).not.toHaveBeenCalled();
    const confirmButtons = screen.getAllByRole("button", { name: "Eliminar" });
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith("w1"));
  });

  it("closes from the footer button", () => {
    const { onClose } = show();
    const closers = screen.getAllByRole("button", { name: "Cerrar" });
    fireEvent.click(closers[closers.length - 1]);
    expect(onClose).toHaveBeenCalled();
  });
});
