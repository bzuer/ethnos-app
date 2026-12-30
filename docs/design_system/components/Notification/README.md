# Notification

A transient top-right message created by `showNotification(message, kind, durationMs)`.

Square block, 12px/700 mono, `bg-light` ink, max 350px, fixed `spacing-lg` from the top-right corner, z-index 1000; fades out over the last 300ms of its 2s life. Kinds: `success` on `primary-blue`, `error` on `primary-red` (also a removal), `info` on `primary-yellow` (fails contrast in light, 1.79:1). It reports the result of an action and nothing else: loading, empty and failed lists are EmptyStates. Messages are short facts: "Added to your list", "Item removed from list", "Item already in your list". The preview shows them in flow.
