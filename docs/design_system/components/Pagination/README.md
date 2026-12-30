# Pagination

Previous / page / Next navigation between a rule above and the end of the list.

`Pagination` takes the previous and next hrefs and an optional position label. Paging follows the API's `hasNext`; totals are shown only when exact.

- Both directions are `a.pagination-btn.btn-positive` (`rel="prev"`, `rel="next"`; the Button shape, min-width 80px) and fill `primary-blue` on hover: moving through pages is going, never removing. An unavailable side is a disabled `button.pagination-btn` (0.4 opacity, no pointer events).
- `.pagination-info` sits centred in `subtle-gray`, uppercase, 12px.
