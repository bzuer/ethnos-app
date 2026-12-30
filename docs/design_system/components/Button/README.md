# Button

Square, ruled, uppercase buttons; colour arrives only on hover.

- Boxed: `.search-btn`, `.action-btn`, `.pagination-btn` (also on `a`). 36px tall, `spacing-sm` x `spacing-md` padding, `bg-light`, `label-gray` 12px/700 uppercase, `border-thin` `border-gray`, `radius-none`. Press moves 1px down.
- Intent: `.search-btn` and `.btn-positive` fill `primary-blue` on hover; `.btn-negative` fills `primary-red`. Both ink `bg-light`.
- Text-only: `.action-link` (16px uppercase `primary-blue`), `.table-link` (12px), `.list-remove-btn` (12px/600 `primary-red`). Hover sets weight 600.
- Group buttons in `.tools-actions` (`spacing-sm` gap, wraps). Labels are verbs: "Export BibTeX", "Add to list", "Run search".
