import api from "./api";

export interface CleanupBatch {
  found: number;
  cleaned: number;
  failed: number;
  next_cursor: unknown;
}

export const accountService = {
  exportData: async (): Promise<Blob> => {
    const res = await api.get<Blob>("/users/me/export", {
      responseType: "blob",
    });
    return res.data;
  },
  disconnectCalendar: async (): Promise<{ revoked_at_google?: boolean }> =>
    (await api.delete("/auth/calendar")).data,
  /** Disconnects Google Health and deletes what was imported from it. */
  deleteHealthData: async (): Promise<{ revoked_at_google?: boolean }> =>
    (await api.delete("/auth/health", { params: { delete_data: true } })).data,
  logoutEverywhere: async (): Promise<void> => {
    await api.post("/auth/logout-all");
  },
  deleteAccount: async (
    deleteCalendarEvents: boolean,
  ): Promise<{ calendar_events?: { not_deleted: number } }> =>
    (
      await api.delete("/users/me", {
        data: {
          confirm: "DELETE",
          delete_calendar_events: deleteCalendarEvents,
        },
      })
    ).data,
  setCalendarHealthMetrics: async (enabled: boolean): Promise<void> => {
    await api.put("/users/me/calendar-health-metrics", {
      calendar_health_metrics: enabled,
    });
  },
  /** One batch of the removal of health figures from past events. */
  cleanCalendarHealth: async (
    dryRun: boolean,
    after: unknown,
  ): Promise<CleanupBatch> =>
    (
      await api.post<CleanupBatch>("/workouts/calendar-health-cleanup", {
        dry_run: dryRun,
        limit: 50,
        after,
      })
    ).data,
};
