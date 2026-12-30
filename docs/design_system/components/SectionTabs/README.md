# SectionTabs

Tabs set as section headings: every detail page renders its data table, then one `SectionTabs`.

Props: `ariaLabel` and `tabs` (`{key, label, content}`); a tab whose content is null is dropped. Arrow keys, Home and End move between tabs.

- Tabs are `button.section-tab` inside `div.title-section.title-section-tabs` (24px, 700, uppercase), `spacing-lg` apart.
- Inactive tabs are `border-gray` (fails contrast: 1.87:1 light, 1.49:1 dark); hover, focus and `.is-active` switch to `label-gray` with a 120ms ease. No underline, no fill.
- Work pages: Abstract, Citations, References, Related (when any), Files. Every other entity ends with Files.
