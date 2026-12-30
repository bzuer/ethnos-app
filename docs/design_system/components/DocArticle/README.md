# DocArticle

Long-form documentation rendered from repository Markdown through the typed AST parser.

The consumer supplies the parsed nodes; no HTML is injected. A chapter opens with `.doc-folio` (eyebrow label plus `doc-folio-number`), a `.doc-lead`, then `.doc-contents` between two rules. Body text is `doc-paragraph` at 80ch; headings `doc-heading-2/3/4` carry a `subtle-gray` `.doc-heading-number`. Quotes and source-language notes take a left `border-gray` rule; code sits on `document-white` in a ruled block; tables reuse `data-table` with `.doc-table`. `.doc-chapter-nav` closes the page with previous, index and next.
