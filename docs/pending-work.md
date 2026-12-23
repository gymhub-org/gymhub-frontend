# Pending work — gymhub-frontend

Status after release v1.1.0 (2026-12-20): the Google Health connection UI is
deployed; nothing has been checked manually in production yet.

## Verify in production

- [ ] Settings → Google Health card: disconnected, connected and error states.
- [ ] Google consent flow and the `/health-success` and `/health-error` pages.
- [ ] Health page (`/salud`): sync and charts with Google Health data.
- [ ] Calendar sync still works.
- [ ] `RouteMap` renders GPS routes.
- [ ] `/privacy` and `/terms` mention Google Health instead of Fitbit.
- [ ] Login works again after the refresh-token key change (users must sign in
      again once).

## Cleanup

- [x] Rename remaining Fitbit-labelled UI text and components to provider-neutral
      wording. Only legacy API wire names remain (`fitbit_data`, `fitbit_log_id`,
      `fitbit_connected`, `fitbit_auth`/`fitbit_api` stages, `FITBIT_*` codes);
      they go when the backend renames them.
- [x] Stop calling deprecated `*-fitbit-*` backend routes (none remain: all calls
      use `/health/*` and `/workouts/*-health-*`).

## Product backlog

- [ ] i18n (Spanish / English) for the whole UI.
- [ ] UI for the decoupled exercise catalog and the open exercise library once
      the backend supports them.
