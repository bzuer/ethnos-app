# SearchForm

The search bar: one input welded to a Search button, with autocomplete, plus ruled fieldsets for filters.

- `.search-form` is a flex row: `.form-input` (36px, 12px mono, `border-gray`, no right border) then `.search-btn`.
- Focus switches the input border to `primary-blue`; there is no glow.
- `.autocomplete-suggestions` drops below the input on `document-white`, `radius-dropdown` bottom corners; rows pad `spacing-md`, the highlighted row takes `bg-light`. Each row starts with a `.suggestion-type` pill (`radius-badge`): title, author or journal in its fixed pastel pair.
- Advanced filters sit in `fieldset.figure-plate` with a `legend.form-label`; fields go in `.search-filters` > `.filter-label` (min 120px, wraps).
- Query text is literal: every word is required; the tips say so in `.search-tips`.
