# Notification

A transient top-right message created by `showNotification(message, kind, durationMs)`.

Square block, 12px/700 mono, `bg-light` ink, max 350px, fixed 20px from the top-right corner, z-index 1000; fades out over the last 300ms of its 2s life. Kinds: `success` on `primary-blue`, `error` on `primary-red`, `info` on `primary-yellow` (fails contrast in light, 1.79:1). Messages are short past-tense facts: "Added to list", "Item removed". The preview shows them in flow.
