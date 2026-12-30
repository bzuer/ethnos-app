# WorkResultItem

One work in a result list: every search result is a work.

Props: `item` (a list row), `labels`, `showVenue`, `showAuthors`, `titleMaxLength`, `pickAuthors`. `WorkResultList` wraps items in `ul.results-list` and renders `.no-results` when empty.

- Title: `h3.result-title` > `a.result-link`, uppercase `primary-blue`, 16px.
- Metadata row: `p.result-meta`, bullets between parts; the open-access badge leads when present; fields are `sans` 14px (`result-field`). Role shows only when not AUTHOR. Counts appear only when above zero.
- Badges row: the list toggle.
- Abstract: `p.result-abstract`, 13px, truncated snippet.
- Items are separated by a `border-gray` rule and `spacing-lg`.
