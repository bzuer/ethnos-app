# FloatingTools

Fixed bottom-right stack of grid-cell buttons: scroll to top, scroll to end and the locale switcher.

Each button is exactly one background-grid cell, `grid-unit` x `grid-height` (36 x 24), `border-gray` rule, `label-gray` 14px bold text; hover fills `document-white`. The locale menu opens upward; the selected option takes a `label-gray` border. `LocaleSwitcher` is the only writer of the `NEXT_LOCALE` cookie. The container is `.floating-tools` (`position: fixed`, `spacing-lg` from the corner, `spacing-md` under 640px); the preview shows it in flow.
