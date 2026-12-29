# SEO and indexability contract

This document is the reference for everything that makes Ethnos crawlable, indexable and
correctly represented in search engines, social cards and app installers. Every rule below is
enforced by `scripts/seo/audit.mjs`, which is the acceptance test for this contract.

## Quick reference

| Surface | Path | Source |
|---------|------|--------|
| Robots | `/robots.txt` | `public/robots.txt` (static) |
| Sitemap index | `/sitemap.xml` | `src/app/sitemap.xml/route.ts` |
| Sitemap sections | `/sitemaps/{pages,recent,works,venues,persons}.xml` | `src/app/sitemaps/[section]/route.ts` |
| Web manifest (default locale) | `/site.webmanifest` | `src/app/site.webmanifest/route.ts` |
| Web manifest (pt, es) | `/{locale}/site.webmanifest` | `src/app/(site)/[locale]/site.webmanifest/route.ts` |
| IndexNow key | `/<key>.txt` | `public/<key>.txt` |
| Audit | `scripts/manage.sh seo audit` | `scripts/seo/audit.mjs` |
| IndexNow submit | `scripts/manage.sh seo indexnow` / `seo indexnow:new` | `scripts/seo/indexnow.mjs` |
| IndexNow schedule (production) | `ethnos-indexnow.timer`, hourly | `scripts/systemd/ethnos-indexnow.{service,timer}` |
| Curated lists | `scripts/manage.sh seo lists` | `public/xml-list/top_{works,venues,persons}.xml` |

All four crawler surfaces bypass the locale middleware through `shouldBypassIntl` in
`src/proxy.ts`; adding a new crawler-facing path means adding it there too.

## Origin and URL construction

`src/lib/site.ts` is the single source of truth for the public origin, the site name (also the
publisher and the JSON-LD `Organization`), the social image and the theme colors. Nothing else may hardcode `https://ethnos.app`.

- `absoluteUrl(path)` — origin + path.
- `localeUrl(locale, path)` — origin + locale-prefixed path, the canonical form of every page URL.
- `alternateUrls(path)` — the `{en, pt, es, x-default}` hreflang map for a path.
- `withQuery(path, query)` / `paginatedPath(path, page)` / `resolvePageParam(value)` — canonical
  URLs for paginated detail pages.

`src/i18n/metadata.ts` re-exports `metadataBase` from the same constant, so `metadataBase`,
`SITE_ORIGIN` and the sitemap all agree by construction.

## Metadata contract

`buildPageMetadata(params, key, path, options)` is the only way a page produces metadata. It
emits, for every page:

- a localized `title` (branded through the layout template `%s | Ethnos Bibliography`), `description`
  and `keywords` read from `messages/{locale}.json` under `metadata.<key>`;
- a self-referential `canonical`, including `?page=N` when `options.query` carries it;
- the complete `en` / `pt` / `es` / `x-default` hreflang set for the same path (query included);
- `robots` — `INDEXABLE_ROBOTS` by default (`index, follow` plus `max-image-preview:large`,
  `max-snippet:-1`, `max-video-preview:-1` for Googlebot), or `NON_INDEXABLE_ROBOTS` when passed;
- `icons`, the locale-specific `manifest`, and optional search-console `verification`;
- Open Graph (`type`, `locale`, `alternateLocale`, `url`, `title`, `description`, `siteName`,
  1200×630 image) and a `summary_large_image` Twitter card.

`options.absoluteTitle` bypasses the title template — used only by the home page, whose title is
already the full brand string.

### Length limits

Bing Webmaster Tools reports a `<title>` over **70** characters as "Title too long" and descriptions
under roughly **120** characters as "too short"; Google truncates past ~160. Every page therefore
emits a title of at most 70 characters and a description of 120–160, enforced by
`src/lib/meta-text.ts` and checked as errors by the audit.

- **Titles.** `fitTitle(template, candidates, truncate?)` — reached through `buildPageMetadata` and
  `fitPageTitle(locale, …)` — takes the candidates in order and keeps the `| Ethnos Bibliography`
  suffix only while the branded title fits; otherwise it emits `{ absolute }` without the brand, and
  only when no candidate fits does it cut on a word boundary with `…`. A work offers
  `title: subtitle (year)`, `title: subtitle`, `title (year)`, `title`, and keeps `(year)` as the tail
  of a truncated title. `citation_title` and `dc.title` always carry the full title; only `<title>` is
  fitted.
- **Descriptions.** `composeDescription(lead, extras, { fill, suffix })` cuts the lead at a sentence
  boundary (or a word boundary with `…` — never an invented full stop), then appends the localized
  extras from `metadata.descriptors.*` until the text reaches 120 characters (`fill: 'min'`) or as much
  as fits in 160 (`fill: 'max'`, used for persons so affiliation, work count and ORCID all make it),
  always reserving room for `pageSuffix` on `?page=N`. Leads and extras per page type:

  | Page | Lead | Extras, in order |
  |------|------|------------------|
  | work | abstract, else the full title | `Authors (year)`, venue (skipped when it repeats the title), `workRecord` → `workRecordMedium` → `workRecordShort` |
  | venue | editorial `summary`, else `venueProfile` | `venuePublisher`, `worksIndexed`, `entityRecord` → `entityRecordShort` |
  | person | `personProfile` | `personAffiliations`, `worksIndexed`, `personOrcid`, `personRecord` → `personRecordShort` |
  | institution / subject | `institutionDetail` / `subjectDetail` | `worksIndexed`, `entityRecord` → `entityRecordShort` |
  | documentation chapter | the chapter `summary` | `docs.chapterContext` |
  | everything else | `metadata.<key>.description`, written to 120–160 in each locale | — |

**Titles carry no brand suffix in `messages/*.json`.** The layout template appends
`| Ethnos Bibliography`; a message title that also spelled out the brand would double it.

### Localized site metadata

`metadata.site.{title,titleTemplate,description,abstract,keywords}` in each message file drives the
root layout. There is no English fallback baked into `layout.tsx`: `/pt` and `/es` get their own
title template, description, abstract and keyword set.

### Indexable vs non-indexable

| Page | Robots |
|------|--------|
| `/`, `/search`, `/venues`, `/about`, `/privacy`, `/terms`, `/license`, the published `/docs` tree, and every entity detail page | index, follow |
| `/search/results`, `/search/global` | noindex, follow — internal search results, also `Disallow`ed in robots.txt (see Robots) |
| `/lists` | noindex, follow — client-only personal reading list |
| `/maintenance` | noindex, follow — also served with HTTP 503 while maintenance is on |
| `/doi/*` | noindex, follow — a resolver that redirects to `/works/{id}` |

Non-indexable pages stay crawlable (never `Disallow`), because a crawler must fetch the page to
see the `noindex`.

### Article-level metadata is works-only

Highwire `citation_*` tags describe a **document**. They are emitted exclusively by
`/works/{id}` (`buildCitationMeta` in `work-detail.ts`) plus the COinS `Z3988` span. Person, venue,
institution and subject pages describe entities, not documents, and carry Dublin Core (`dc.title`,
`dc.creator`, `dc.publisher`, `dc.subject`, `dc.type`, `dc.identifier`, `dc.language`, `dc.relation`)
only. Adding `citation_title` to a non-work page tells Google Scholar the page is an article and is
a conformance bug.

On a work, `citation_author` and `dc.creator` list every author the record credits, deduplicated by
person and never by spelling; the venue is `citation_journal_title` for an article and
`citation_inbook_title` for a chapter (a book's venue is the book itself and is not repeated).

## Structured data

`src/lib/structured-data.ts` builds every JSON-LD node and `src/components/common/JsonLd.tsx` is
the only component allowed to render one. The component prunes empty values and escapes `<`, `>`,
`&` and the U+2028/U+2029 separators, so an entity title containing `</script>` cannot break the
page — never hand-roll `dangerouslySetInnerHTML={{ __html: JSON.stringify(...) }}`.

- Every page: an `@graph` with `Organization` (`#organization`) and `WebSite` (`#website`, carrying
  the `SearchAction` pointing at `/search/results?q=`).
- `/works/{id}`: `Book` for type BOOK, `Chapter` for CHAPTER and `ScholarlyArticle` otherwise, with
  authors/editors/translators/contributors split by role, `isPartOf` the venue (`Periodical` for an
  article, `Book` for a chapter) or else the `WebSite`, DOI as a `PropertyValue` plus `sameAs`,
  subjects as `keywords`, `isAccessibleForFree` from open access, and `license` when the publication
  carries a license URL.
- `/venues/{id}`: `Periodical`. `/persons/{id}`: `Person`. `/institutions/{id}`: `Organization`.
  `/subjects/{id}`: `DefinedTerm`.
- `/docs/{collection}`: `CollectionPage` wrapping an `ItemList` of its chapters.
  `/docs/{collection}/{slug}`: `TechArticle` carrying `inLanguage: en` — the document body is the
  English source and only the page chrome is localized, so the node must not claim the page locale.
- Every detail page also emits a `BreadcrumbList`. A breadcrumb level is only added when a real
  listing page exists — venues get `Home › Journals › name`, everything else gets `Home › name`,
  because works, persons, institutions and subjects have no catalog route.

## Sitemaps

`/sitemap.xml` is a **sitemap index** over five sections. Each section lists **one `<url>` per
resource, at its canonical default-locale URL**, with no `/pt`/`/es` twins and no `xhtml:link`
alternates. hreflang is declared in every page's `<head>` — complete, including itself and
`x-default`, and reciprocal — which Google and Bing accept as the sole hreflang source; the pt/es
variants hold the same bibliographic record with translated chrome and are discovered through it. A
file holds up to 50,000 resources.

| Section | Contents | Source | `<lastmod>` |
|---------|----------|--------|-------------|
| `pages` | `/`, `/search`, `/venues`, the published documentation tree, `/about`, `/privacy`, `/terms`, `/license` | `STATIC_PAGES` + `listDocPages()` + `TEXT_PAGES` in `src/lib/sitemap.ts` | documentation, about and legal pages: git commit date of the newest source (`docs/…`, `LICENSE`) |
| `recent` | every work added in the last 90 days, newest first, up to 50,000 works | `listRecentlyAddedWorks` → `/works?sort_by=id&sort_order=DESC` | the work's `added_to_database` |
| `works` | 50,000 random works among those cited at least 10 times | `public/xml-list/top_works.xml` | none |
| `venues` | the 50,000 best venues by `total_score` | `public/xml-list/top_venues.xml` | none |
| `persons` | the 50,000 best persons with a public profile (`profile_hidden = 0`) by h-index, then citations | `public/xml-list/top_persons.xml` | none |

- **Why `recent` exists.** The curated lists are regenerated on demand and do not change between
  regenerations, while the corpus grows by thousands of works a day in bursts; the home page draws
  its links from the newest works, so the sitemaps must list them too. `recent` follows the corpus
  by itself.
- **Refresh.** Both routes are `force-static` with `revalidate = 3600`: generated at build, then
  regenerated in the background at most hourly, so `recent` needs no deploy. A failed refresh reuses
  the last good in-memory copy or throws, and ISR keeps serving the previous file; only a build
  that runs while the API is down emits an empty `recent`, which the first revalidation fills.
- **`lastmod` is emitted only when it is true.** A curated list knows when the *list* changed, not
  when a page did, so its URLs carry no `lastmod`; a file mtime is the checkout time, and using it
  would re-date every curated URL on each clone or pull, which teaches crawlers to ignore `lastmod`
  site-wide. Static pages carry none either. The index `<lastmod>` of a section is its newest entry, or
  the git commit date of its curated list. Dates come from `git log -1 --format=%cI` with an mtime
  fallback and are never "now".
- **Curated lists.** `scripts/manage.sh seo lists` rewrites the three files from the `data`
  database (read-only queries through the `mariadb` client, on the host that holds it): venues and
  persons best-first, works a new random draw on every run. Commit the result; merged or deleted
  records keep their id in the file and answer 404 until the next run. After regenerating, run the
  audit: its `sitemap targets` group requests a sample of every section.
  The persons query skips persons without a public profile (`persons.profile_hidden = 1`). Until the
  database has that column the run stops at the persons list and leaves that file untouched. Rerun it
  after a person is hidden: their id otherwise stays in the committed list and answers 404.
- **Documentation is listed only while it has content.** `listDocPages()` skips chapters whose source
  file is empty (they answer 404), so the sitemap never advertises a blank page, and the section being
  unlinked from the chrome means the sitemap is its only discovery path while it is published.
- The curated lists use a bespoke `<item>works/123</item>` format. `normalizeTopItem` tolerates a
  leading origin, a plural or singular prefix, and rejects ids that are not URL-safe.
- Each section is capped at `SITEMAP_URL_LIMIT` (50,000) resources and a curated list publishes its
  first 50,000 ids. Every new works draw publishes a different sample, and `indexnow:new` submits
  the works that entered it. `recent` fills its file (~9 MB uncompressed at the cap).
- **Noindex pages are never listed** (`/lists`, `/search/*`, `/maintenance`, `/doi/*`).

## Web manifest

The manifest is generated per locale from `messages/{locale}.manifest.*`, so an installed PWA in
Portuguese shows Portuguese naming and shortcuts. All three share one `id` (`/?source=pwa`), so
browsers treat them as the same application.

Declared: `id`, `name`, `short_name`, `description`, `lang`, `dir`, `start_url` (locale-prefixed),
`scope`, `categories`, `display`, `display_override`, `orientation`, `theme_color`,
`background_color`, icons at 16/32/180/192/512 with separate `any` and `maskable` entries,
screenshots with their **real** pixel dimensions, and three functional shortcuts (search, journals,
list) pointing at locale-prefixed paths.

The layout links the manifest through `metadata.manifest`, not a hand-written `<link>`.

## Robots

`public/robots.txt` is static, hand-maintained and deliberately minimal. It:

- allows everything for the wildcard group;
- disallows `/search/results` and `/search/global` under all three locale prefixes — the one
  exception to "never Disallow a noindex page": their query strings are an unbounded crawl space
  (entity pages link `?author=…&subject=…` combinations), every rendered page fires a search server
  action, and they are noindex anyway. The links into them carry `rel="nofollow"`;
- points at `https://ethnos.app/sitemap.xml`.

The audit requires the six search Disallow lines. There are no per-locale robots files;
`robots.txt` is only valid at the origin root.

## HTTP status contract

- Missing or malformed entity ids return **404**. The backend answers a malformed id with
  `400 VALIDATION_ERROR`; `isMissingEntityError` in `src/lib/api.ts` folds that into "absent" so the
  page calls `notFound()` instead of surfacing a 500. A 5xx on a bad id makes Search Console report
  server errors and throttles crawl rate.
- Legacy routes under `(redirects)` answer **308 Permanent Redirect** via `permanentRedirect` from
  `@/i18n/routing`, so link equity transfers.
- `/doi/{doi}` keeps a temporary redirect: the DOI-to-work mapping is data, not a URL rename.
- `/en` and `/en/…` answer **308** to the unprefixed URL: with `localePrefix: 'as-needed'` the
  default-locale prefix is never canonical. No internal link produces it (`LocaleLink` never passes
  `locale` to next-intl's `Link`, which would force the prefix), so it only catches legacy URLs.
- An unprefixed URL requested with a `NEXT_LOCALE=pt|es` cookie, or with a pt/es Accept-Language and
  no cookie, answers **307** to the prefixed URL with `Cache-Control: private, no-store`. Unprefixed
  URLs therefore always render English, and Portuguese content always sits at a `/pt` URL whose
  canonical matches the address bar.
- Entity detail pages render on request; `?page=N` on persons, venues, institutions and subjects is
  read from the query string, and the canonical keeps `?page=N`. In production nginx answers the
  `/en` 308 before the application.
- Maintenance mode answers every page, `/maintenance` included, with the localized maintenance page,
  **503**, `Retry-After: 3600` and `Cache-Control: no-store`. Google treats the outage as temporary,
  keeps the indexed URLs and ignores the body of a 5xx, its `noindex` and canonical included, and no
  cache keeps the page. `robots.txt`, the sitemaps and the assets bypass it and keep answering 200,
  because Google reads a 503 `robots.txt` as a block on all crawling. Google advises a 503 for a day
  or two at most: past that, indexed URLs start to drop.

## Response headers

`next.config.mjs` sets `X-Content-Type-Options: nosniff`, `Referrer-Policy:
strict-origin-when-cross-origin`, `X-DNS-Prefetch-Control: on` and the Content-Security-Policy
(report-only unless `CSP_ENFORCE=1` at build time) for every path, plus the crawler cache policy
for `robots.txt`, `sitemap.xml` and `/sitemaps/*` and a one-day lifetime for the icons. The nginx
vhost replaces Next's `private, no-store` on entity pages answering 200 to a non-RSC request with
`public, max-age=0, s-maxage=86400, stale-while-revalidate=604800`, so the edge can serve repeat
fetches; the audit samples entity pages without asserting it, since it also runs against Next
directly.

## Search-console verification

`buildPageMetadata` reads `SEO_GOOGLE_SITE_VERIFICATION`, `SEO_BING_SITE_VERIFICATION` and
`SEO_YANDEX_SITE_VERIFICATION` from the environment and emits the corresponding verification meta
tags when present. Provision them in `/etc/next-frontend.env` like any other secret — never in the
worktree.

## IndexNow

The key lives at `public/<key>.txt` and its content must equal its filename; the audit checks both.

```bash
scripts/manage.sh seo indexnow:new                   # new or re-dated sitemap URLs only (what the timer runs)
scripts/manage.sh seo indexnow:new --dry-run         # list what would be sent
scripts/manage.sh seo indexnow                       # submit the static pages
scripts/manage.sh seo indexnow --urls changed.txt    # submit an explicit list
scripts/manage.sh seo indexnow --section all --dry-run
```

IndexNow is a *change* notification protocol — resubmitting the whole corpus is abuse; submit what
actually changed. `--new` does exactly that: it compares the sitemap entries with
`.cache/indexnow/state.json` (gitignored) and sends only URLs never submitted or whose `lastmod`
changed. The state is written after every accepted batch (10,000 URLs), an HTTP `429` ends the run
with the remainder still pending, and entries that a fetched section no longer lists are pruned (an
empty section is never pruned). `--source http://127.0.0.1:1212` reads the sitemaps from local nginx
while the submitted URLs stay on `https://ethnos.app`.

On production the hourly `ethnos-indexnow.timer` runs `--section all --new --limit 10000`. It is
installed by `scripts/manage.sh systemd:install` (and so by every `deploy`) only when
`INDEXNOW_AUTOSUBMIT=1` is set in `/etc/next-frontend.env` — set it on the production host only.
While maintenance is on, its runs are skipped (`ConditionPathExists=!` on the maintenance drop-in),
so no URL answering 503 is announced and the pending ones go out at the first run after it.

Google retired sitemap ping in 2023, does not consume IndexNow and restricts its Indexing API to
job postings and livestreams, so there is no Google step: the domain is verified by a DNS TXT record
and the sitemap is discovered through `robots.txt` and Search Console.

## Auditing

```bash
scripts/manage.sh seo audit                     # against the public nginx port (1212)
scripts/manage.sh seo audit --sample 5          # more entity samples per type
scripts/manage.sh seo audit --probe 25          # more sitemap URLs requested per section (0 to skip)
SEO_BASE=http://127.0.0.1:1210 scripts/manage.sh seo audit
node scripts/seo/audit.mjs --base <url> --skip-entities
```

The audit fails the build on any conformance error and reports advisories separately. A title over
70 characters and a description outside 120–160 are errors — `meta-text.ts` makes both impossible,
so a failure means a page bypassed it.

It verifies robots directives and sitemap reachability, sitemap XML validity, URL and byte limits,
`<lastmod>` values that parse and are never in the future (and are present on every `recent` URL),
canonical-only sitemap URLs without `xhtml:link`, a sample of every section's URLs answering 200, the
search Disallow lines, the `/en` 308 and the negotiated 307, hreflang completeness in every page head,
no `Set-Cookie`, no `private`/`no-store` `Cache-Control` and no `/en`-prefixed link on any audited
page, manifest validity and asset reachability for all three locales, and — per sampled page — a single non-empty title, a single description, a single
self-referential canonical, the full hreflang set, `<html lang>`, the robots directive matching the
page's expected indexability, the Open Graph and Twitter set with a reachable image, the locale
manifest link, parseable JSON-LD of the expected types, 404s for unknown entities, and 308s for
legacy routes.

The documentation tree is audited from the `pages` sitemap: when it lists `/docs`, the hub is audited
in all three locales plus the first collection index (`CollectionPage`) and chapter (`TechArticle`)
it lists; when it lists none, the audit requires `/docs` to answer 404.
