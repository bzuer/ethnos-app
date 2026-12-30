# Header

The global header: the `ETHNOS_APP` wordmark over a bullet-separated breadcrumb navigation, closed by a `border-gray` rule.

Rendered once per page by `layout.tsx`. The consumer supplies the four localized link labels and the reading-list count.

- Wordmark: `p.title-primary`, text `ETHNOS_APP`, never a link and never an image.
- Links: `a.nav-breadcrumb` (uppercase, 16px, weight 500), joined by `span.breadcrumb-separator` containing ` • ` with `aria-hidden="true"`.
- The current page carries `aria-current="page"` and turns bold `data-gray`.
- The list link carries `span.list-counter`, shown only with `.active` (count > 0): `primary-red` pill, `radius-counter`, 10px. White on `primary-red` fails contrast in dark (2.86:1).
- Order is fixed: Home, Search, Journals, List.
