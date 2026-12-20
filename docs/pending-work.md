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

- [ ] Rename remaining Fitbit-labelled UI text and components to provider-neutral
      wording.
- [ ] Stop calling deprecated `*-fitbit-*` backend routes, if any remain, before
      the backend removes them.

## Product backlog

- [ ] i18n (Spanish / English) for the whole UI.
- [ ] UI for the decoupled exercise catalog and the open exercise library once
      the backend supports them.
