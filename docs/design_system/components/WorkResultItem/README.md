# WorkResultItem

One work in a result list: every search result is a work.

Props: `item` (a list row), `showVenue`, `showAuthors`, `titleMaxLength`, `pickAuthors`; its labels come from the `common` messages. `WorkResultList` wraps items in `ul.results-list` and, when there are none, shows its `emptyLabel` in an EmptyState.

- Title: `h3.result-title` > `a.result-link`, uppercase `primary-blue`, 16px.
- Metadata row: `p.result-meta`, bullets between parts; the open-access badge leads when present; every field is a `span.result-field` (`sans` 14px). Role shows only when not AUTHOR. Counts appear only when above zero.
- Badges row: the list toggle.
- Abstract: `p.result-abstract`, 13px, truncated snippet.
- Items are separated by a `border-gray` rule and `spacing-lg`.
