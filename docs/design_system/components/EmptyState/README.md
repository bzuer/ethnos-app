# EmptyState

The ruled box a list or page shows when it has nothing else to show.

`.empty-state` is a full-width `border-gray` box on `bg-light`, `spacing-xl` x `spacing-md` padding, 13px/1.5 text; its paragraphs stack `spacing-sm` apart. It stands where the list would be: loading for the first time, failed to load, holding nothing, waiting for a query, or the site offline for maintenance. A list that reloads keeps its rows under `aria-busy` instead. The consumer supplies the localized sentences; state facts, do not apologise.
