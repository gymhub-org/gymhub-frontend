import { describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import DayDetailModal from "./DayDetailModal";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import type { Workout } from "../../../services/workout";
import type { WorkoutEditControls } from "../api/useWorkoutEdit";

const past = {
  id: "w1",
  title: "Pecho",
  start_time: "2020-03-02T10:00:00",
  end_time: "2020-03-02T11:00:00",
  google_event_id: "g1",
  health_data: null,
  exercise_sets: [],
} as unknown as Workout;

const future = {
  ...past,
  id: "w2",
  title: "Pierna",
  start_time: "2999-01-01T10:00:00",
  end_time: "2999-01-01T11:00:00",
  google_event_id: null,
} as unknown as Workout;

const second = {
  ...past,
  id: "w3",
  title: "Espalda",
  start_time: "2020-03-02T18:00:00",
  end_time: "2020-03-02T19:00:00",
  google_event_id: null,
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
  handlers: {
    onDelete?: (id: string) => Promise<void>;
    onClose?: () => void;
  } = {},
  workouts: Workout[] = [past],
) => {
  const onClose = handlers.onClose ?? vi.fn();
  const onDelete = handlers.onDelete ?? vi.fn().mockResolvedValue(undefined);
  render(
    <StaticI18nProvider locale="es">
      <DayDetailModal
        selectedDay={{ date: new Date(2020, 2, 2), workouts }}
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
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith("w1"));
  });

  it("closes from the footer button", () => {
    const { onClose } = show();
    const closers = screen.getAllByRole("button", { name: "Cerrar" });
    fireEvent.click(closers[closers.length - 1]);
    expect(onClose).toHaveBeenCalled();
  });

  it("lets a future workout be deleted without leaving a time editor open", async () => {
    const { onDelete, onClose } = show(makeEdit(), {}, [future]);
    fireEvent.click(screen.getByTitle("Eliminar"));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith("w2"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("cancelling the time editor of a future workout keeps the modal open", () => {
    // jsdom has no scrollTo; the wheel pickers call it on mount.
    Element.prototype.scrollTo = vi.fn();
    const { onClose } = show(makeEdit(), {}, [future]);
    fireEvent.click(screen.getByTitle("Editar horario"));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).not.toHaveBeenCalled();
    screen.getByTitle("Editar horario");
    screen.getByTitle("Eliminar");
  });

  it("deletes only the chosen workout when the day has several", async () => {
    const { onDelete } = show(makeEdit(), {}, [past, second]);
    const trashes = screen.getAllByTitle("Eliminar");
    expect(trashes).toHaveLength(2);

    fireEvent.click(trashes[1]);
    // One confirm step, tied to the second workout only.
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    expect(onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
    expect(onDelete).toHaveBeenCalledWith("w3");
  });

  it("gives each session of a day its own heading and actions", () => {
    show(makeEdit(), {}, [past, second]);
    expect(screen.getByRole("dialog", { name: /marzo/ })).toBeTruthy();
    for (const name of [/Pecho/, /Espalda/]) {
      const session = screen.getByRole("region", { name });
      expect(within(session).getByTitle("Eliminar")).toBeTruthy();
    }
    expect(screen.queryByText("BD")).toBeNull();
  });
});
