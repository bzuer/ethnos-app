# Badge

Small uppercase status labels, `radius-badge`, 12px/700 mono.

- `.badge.open-acess` (class spelled as in the source): solid `primary-yellow` inked `bg-light`; fails contrast in light (1.79:1). Link it with `.badge-link` to the open-access DOI.
- Indexing badges are outlined: `.diamond` `primary-yellow`, `.doaj` `primary-blue`, `.scielo` `primary-red`, `.scopus` `label-gray` on `border-gray`.
- `.badge-list-toggle` adds or removes a work from the reading list: `badge-neutral` fill, then `badge-in-list` once listed; hovering a listed badge fills `primary-red` and swaps its label to the remove text. It shows a Notification on each change.
