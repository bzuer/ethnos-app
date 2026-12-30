# Header

The global header: the `ETHNOS_APP` wordmark over a bullet-separated breadcrumb navigation, closed by a `border-gray` rule.

`layout.tsx` renders the wordmark and `MainNavigation`, which receives the four localized link labels; the reading-list count comes from the browser.

- Wordmark: `p.title-primary`, text `ETHNOS_APP`, never a link and never an image.
- Links: `a.nav-breadcrumb` (uppercase, 16px, weight 500), joined by `span.breadcrumb-separator` containing ` • ` with `aria-hidden="true"`.
- The link of the page in view carries `aria-current="page"` and turns bold `data-gray`.
- The list link carries `span.list-counter`, shown only with `.active` (count > 0): `primary-red` pill inked `bg-light`, `radius-counter`, 10px.
- Order is fixed: Home, Search, Journals, List.
