# DataTable

The record table every detail page opens with, and the list table of the home page and catalogues.

`table.data-table` is fixed-layout, full width, ruled `border-gray` around and between rows. Headers are 12px/600 uppercase `label-gray` on `document-white`; cells are 12px `data-gray`, `spacing-sm` x `spacing-md`. Rows hover to `document-white`. Column widths come from a modifier class (`.item-detail-table` 45/55, `.recent-items-table` 45/35/20, `.homepage-venues-table` 40/35/25, `.personal-list-table` 50/35/15, `.doc-chapters-table` 8/38/54). Cells take no class of their own; links inside are `.table-link`. A table followed by its call to action sits in `.table-block`, which joins the two and stretches the button to the table's width (the home page's updates and journals, the documentation index).
