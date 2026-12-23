# API request: which publication is shown for a work

A change the Ethnos API needs, carried out in the API repository (`ethnos-api`), not here. This file is removed once it is live.

A work can have several publications, and it is normal for one to have a DOI and another none: the e-book is registered, the hardback of the same year is not. The API chooses the one it shows by two different rules, and neither looks at the DOI:

| Where | Today |
|---|---|
| Lists and embedded rows: `latestPublicationJoin` (`src/utils/db.js`) | the highest id |
| The same choice written out: `bibliography.service.js` (two queries), `organizations.service.js` (`buildIndexWalkSql`, `buildCorpusSortSql`) | the highest id |
| The work page: `pickPrimaryPublicationRow` (`works.service.js`) | the latest year, then has files, then the highest id |

On 2026-12-20, 1,813 cards and 1,789 work pages show no DOI for a work that has one, and 3,532 works show one publication in a list and another on their page. The next pipeline run joins the editions of about 18,900 books and keeps every publication, which would add about 4,000 cards and 2,600 pages to those. **It is best deployed before that run**; nothing breaks if it is not, those DOIs are only one line lower.

## The rule

One rule everywhere: **the registered publication first (it has a DOI), then the latest year, then the highest id**, among the publications that match the request's filters.

```sql
ORDER BY p2.doi IS NULL, p2.year DESC, p2.id DESC LIMIT 1
```

`has_files` leaves the page's rule: the page already gathers the files of every publication, and with it the page and the lists cannot agree.

## The change

In `src/utils/db.js`, one builder that every caller uses:

```js
const primaryPublicationId = (workRef = 'w.id', matchConditions = '') =>
  `SELECT p2.id FROM publications p2 WHERE p2.work_id = ${workRef}` +
  `${matchConditions ? ` AND ${matchConditions}` : ''}` +
  ' ORDER BY p2.doi IS NULL, p2.year DESC, p2.id DESC LIMIT 1';

function latestPublicationJoin(alias = 'pub', joinType = 'LEFT', matchConditions = '') {
  return `${joinType} JOIN publications ${alias} ON ${alias}.id = (${primaryPublicationId('w.id', matchConditions)})`;
}
```

- The filter must come before `ORDER BY`; today it is appended to the end of the subquery.
- `bibliography.service.js` and `buildIndexWalkSql` use `primaryPublicationId('cb.work_id')` and `primaryPublicationId('page.work_id')`.
- `buildCorpusSortSql` takes `MAX(p.id)` while grouping the whole corpus. It cuts the page first and chooses afterwards, as `buildIndexWalkSql` already does.
- `pickPrimaryPublicationRow` compares `Boolean(row.doi)` first, then year, then id.
- The cached answers hold the old choice: change the versions of `work:v7` and of the list keys.

## Measured

On the development database, median of repeated warm runs:

| Query | Today | Asked |
|---|---:|---:|
| A list of 100 works, all with several publications | 0.8 ms | 1.6 ms |
| 100 recent works | 0.7 ms | 1.3 ms |
| All 2,031 works of the person with most | 14 ms | 34 ms |
| First page of the largest institution (27,227 works), page cut first | 74 ms | 44 ms |

No index is needed: a work has few publications, and they are read by `work_id`.

## Accepted when

1. No work with a DOI is shown without one. This returns 0:

   ```sql
   SELECT COUNT(*) FROM (SELECT work_id FROM publications GROUP BY work_id HAVING COUNT(doi) > 0) t
   JOIN publications p ON p.id = (SELECT p2.id FROM publications p2 WHERE p2.work_id = t.work_id
                                  ORDER BY p2.doi IS NULL, p2.year DESC, p2.id DESC LIMIT 1)
   WHERE p.doi IS NULL;
   ```

2. Without filters, a card's `publication_id` equals the `primary_publication_id` of `/works/{id}`.
3. With a filter, the card shows a publication that matches it.
4. The descriptions in the OpenAPI spec that say "latest publication (highest id)" and "latest year, then has files" state the new rule.

The app needs no change: it reads `doi`, `publication_year` and `venue` from the publication the API chooses.
