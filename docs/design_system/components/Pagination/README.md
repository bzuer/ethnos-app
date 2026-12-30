# Pagination

Previous / page / Next navigation between a rule above and the end of the list.

Paging follows the API's `hasNext`; totals are shown only when exact. The consumer supplies the hrefs and the localized labels.

- Buttons are `.pagination-btn` (the Button shape, min-width 80px); the unavailable side takes `.disabled` (0.4 opacity, no pointer events).
- `.pagination-info` sits centred in `subtle-gray`, uppercase, 12px.
