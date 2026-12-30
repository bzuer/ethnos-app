Ethnos is a bibliographic catalogue for anthropology and sociology. The interface is a sheet of graph paper with records typed onto it: one centred monospace column, uppercase labels, 1px rules, two ink colours for meaning, and nothing that moves or glows. It creates nothing; it delivers structured records as clean, evident pages with the least computation possible. Build every surface so it could be printed.

## Principles

- **Records, not interface.** The page is a document. Data tables, result lists and labelled fields carry the content; chrome is limited to a header, a footer and section tabs.
- **Rules, not boxes.** Structure comes from `border-thin` rules in `border-gray`. No shadows, no fills behind sections, no cards. Corners are square (`radius-none`) everywhere except the four small exceptions in Radius.
- **Two meanings in colour.** `primary-blue` means go, open, link, add. `primary-red` means remove, error, count of the personal list. `primary-yellow` means open access, and fills the info notification. Every other pixel is grey.
- **Monospace first.** Set everything in the `mono` family. The `sans` family is reserved for the bibliographic fields inside a result metadata row (`result-field`).

## Content fundamentals

- **Voice.** Terse, impersonal, imperative on controls: "Search", "Run search", "Export BibTeX", "Add to list", "Remove item", "Load more". No first person ("Reading list", not "My list"; "Scheduled maintenance", not "We will be right back"), no "please", no exclamation marks, no emoji.
- **Casing.** Uppercase is applied by CSS, not typed: write strings in sentence or title case in `messages/{en,pt,es}.json` ("Most recent works added to the collection") and let `title-primary`, `page-title`, `title-section`, `form-label`, buttons, badges and breadcrumbs uppercase them. Documentation headings (`doc-heading-*`) and abstracts stay in their own case.
- **The name.** The project is *Ethnos Bibliography*, *Ethnos* in running text. `ETHNOS_APP` is the visual mark of the header and the footer, set by CSS case, never written as a name in prose.
- **Counts and numbers.** Counts use ICU plurals ("{count, plural, one {# work} other {# works}}") and every number is formatted for the page locale. Labels pair with values as `Cited by: 1,204`.
- **Separators.** Join inline metadata and navigation with a bullet `•` (`meta-separator`, `breadcrumb-separator`), never commas or pipes.
- **Three locales.** English, Portuguese and Spanish; every string exists in all three with identical structure. Portuguese addresses the reader as *você*, Spanish as *tú*, in the interface and in the legal texts alike. Allow 30% growth for pt and es in buttons and tabs.
- **Placeholders** describe what may be typed: "Search works by title, author, or keyword...", "Title, author, journal...".

## Colour

- Ground is `bg-light`; the 36 x 24 px background grid is drawn in `document-white` lines at 1px (`grid-unit` x `grid-height`). Keep the grid on every page body.
- Text: `data-gray` for values and body copy, `label-gray` for labels, headings and button text, `subtle-gray` for tertiary metadata. Never put text in `border-gray` except a disabled or inactive state.
- Links are `primary-blue`, no underline; hover thickens to weight 600 instead of changing colour.
- Buttons are `bg-light` with `label-gray` text and a `border-gray` rule; on hover a positive button fills `primary-blue` and a negative one fills `primary-red`, both inked `bg-light`.
- Notifications fill `primary-blue` (success), `primary-red` (error) or `primary-yellow` (info), inked `bg-light`.
- Dark theme is a straight swap of the same names; it follows `prefers-color-scheme` in the app, and `color-scheme: light dark` lets scrollbars and native controls follow too.

### Known contrast failures (kept exact from the source)

| Pair | Light | Dark |
|---|---|---|
| `bg-light` text on `primary-yellow` (open-access badge, info notification) | 1.79:1 | 12.6:1 |
| `primary-yellow` text on `bg-light` (Diamond badge) | 1.79:1 | 12.6:1 |
| `border-gray` text (inactive tab, breadcrumb bullets) and control borders | 1.87:1 | 1.49:1 |
| `subtle-gray` text on `bg-light` | 11.9:1 | 3.26:1 |
| `document-white` on `badge-neutral` (list toggle) | 4.24:1 | 4.82:1 |

Do not reuse these pairings for new text; pick `data-gray` or `label-gray` on `bg-light` instead.

## Typography

- No web fonts are loaded. `mono` resolves to SF Mono, Menlo, Consolas or Liberation Mono; `sans` to the platform UI face (`system-ui`, then San Francisco, Segoe UI, Roboto, Noto Sans and so on).
- Sizes are fixed px on a 19px root. Base line height is 1.6; documentation prose is 1.8; abstracts 1.5; metadata rows 1.2.
- Hierarchy is set by weight and case, not size jumps: `title-primary` 32/800, `page-title` 30/800, `title-section` 24/700, `item-subtitle` 18/700, then 16, 14, 13, 12, 11, 10.
- Body copy in documentation is `doc-paragraph` capped at 80ch. Data is `data-cell` at 12px.

## Spacing and layout

- One column: `.container`, `container-max` 800px, `spacing-lg` gutters, centred, with `spacing-xxl` above and below the page.
- Steps are `spacing-xs` 4, `spacing-sm` 8, `spacing-md` 16, `spacing-lg` 24, `spacing-xl` 36, `spacing-xxl` 60. Controls pad `spacing-sm` x `spacing-md`, stand 36px tall and carry no outer margin: their group spaces them (`.tools-actions` gap, `.action-links` padding, `.pagination-nav`).
- Sections are separated by `spacing-xl`; result items by a rule plus `spacing-lg`.
- Below 640px only the floating tools tighten to `spacing-md` and doc layouts collapse to one column; the 800px column already fits.

## Borders, radius, elevation, motion

- Every outline is `border-thin` solid `border-gray`. Doc contents items use a dotted rule; doc quotes and source-language notes use a left rule.
- `radius-none` everywhere. Exceptions: `radius-badge` (badges, suggestion pills), `radius-dropdown` (autocomplete bottom corners), `radius-counter` (list counter).
- No shadows. Elevation is z-index only: autocomplete 1000, notifications 1000, floating tools 900, skip link 9999.
- Motion is limited to a 120ms colour ease on section tabs, a 0.15s background ease on suggestions, a 1px press on buttons (`translateY(1px)` on `:active`), a 0.3s notification fade-out and the stepped blinking cursor.

## States

- Hover on links and text buttons: weight 600. Hover on boxed buttons: fill as described in Colour. Hover on table rows: `document-white`.
- Focus: inputs switch their border to `primary-blue`; the skip link takes a 2px `primary-blue` outline offset 2px; section toggles take a `border-thin` `label-gray` outline. Section tabs drop their outline on focus and rely on the `label-gray` colour change only.
- Current page: the header link of the page in view carries `aria-current="page"` and goes bold `data-gray`.
- Busy: a list that reloads carries `aria-busy="true"`, at 0.7 opacity with a wait cursor, until the new page replaces it.
- Disabled: a disabled boxed button (`:disabled`) drops to 0.4 opacity and takes no pointer events.
- Waiting, failed and empty: a list that is loading for the first time, failed to load, holds nothing or waits for a query shows one EmptyState in its place. Notification is never used for these: it is only the transient message of an action.

## Iconography

None. The interface has no icon set and no glyph font: actions are labelled words, separators are `•`, the scroll tools use text arrows and the locale switcher shows `EN` / `PT` / `ES`. Do not add icons. The app mark is the lowercase `eth` set white on a black rounded square (Logos); it is used only as favicon and installed-app icon, never inside pages.

## Components

Static renditions from `public/css/styles.css`, which `components/bundle.css` carries without its custom-property blocks. Use the class names exactly; never write inline styles. Header, Footer, SectionTabs, Pagination and FloatingTools form the chrome; WorkResultItem, DataTable and Badge show records; SearchForm and FilterChips query; Button, Notification, EmptyState and DocArticle complete the set.

## Not synced

- Fonts: none; the source loads no font files.
- `components/bundle.css` is `public/css/styles.css` without its two custom-property blocks; `tokens.css` declares the same names, so the stylesheet and the system share one vocabulary.
- Components are static HTML renditions styled by `bundle.css`; the React components (`SectionTabs`, `WorkResultItem`, `Pagination`, `MainNavigation`, `ListToggleBadge`, `SearchAutocomplete`, `ScrollTools`, `LocaleSwitcher`) were not built into a bundle.
