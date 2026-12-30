'use client';

import { useSearchParams } from 'next/navigation';
import { Fragment, useEffect, useState, useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import LocaleLink from '@/components/common/LocaleLink';
import Pagination from '@/components/common/Pagination';
import { actGetVenuesPage } from '@/lib/actions';
import { formatNumber } from '@/lib/format';
import type { VenueListItem, VenueListPage } from '@/lib/venues';
import { usePathname } from '@/i18n/routing';

type Props = {
  initial: VenueListPage;
  paginated?: boolean;
};

const subscribeNever = () => () => {};

export default function VenuesList({ initial, paginated = false }: Props) {
  const tv = useTranslations('venues.detail');
  const tc = useTranslations('common');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const page = paginated && mounted ? Math.max(1, Math.floor(Number(searchParams?.get('page')) || 1)) : 1;
  const [loaded, setLoaded] = useState<VenueListPage | null>(null);
  const [failedPage, setFailedPage] = useState<number | null>(null);
  const error = failedPage === page;
  const state = page === initial.page ? initial : (loaded?.page === page ? loaded : null);
  const loading = !state && !error;

  useEffect(() => {
    if (page === initial.page) return undefined;
    let cancelled = false;
    actGetVenuesPage(page)
      .then((result) => { if (!cancelled) setLoaded({ ...result, page }); })
      .catch(() => { if (!cancelled) setFailedPage(page); });
    return () => { cancelled = true; };
  }, [page, initial.page]);

  const items = state?.items ?? [];
  const pageHref = (target: number) => (target > 1 ? `${pathname}?page=${target}` : pathname);

  const segments = (v: VenueListItem) => [
    v.type,
    v.publisher || tc('entities.publisherUnknown'),
    v.coverage,
    v.issn ? `${tv('issn')} ${v.issn}` : '',
    v.eissn && v.eissn !== v.issn ? `${tv('eissn')} ${v.eissn}` : '',
    !v.issn && !v.eissn && v.isbn13 ? `${tv('isbn13')} ${v.isbn13}` : '',
    v.worksCount !== null ? tc('meta.worksCount', { count: v.worksCount }) : '',
    v.citedByCount !== null ? `${tc('meta.citedBy')}: ${formatNumber(v.citedByCount, locale)}` : '',
    v.hIndex ? `${tv('hIndexLabel')}: ${formatNumber(v.hIndex, locale)}` : '',
    v.impactFactor ? `${tv('impact')}: ${formatNumber(Math.round(v.impactFactor * 100) / 100, locale)}` : '',
    v.quartile ? `${tv('sjr')} ${v.quartile}` : '',
    v.country
  ].filter(Boolean);

  return (
    <div>
      {error ? <div className="empty-state" role="status"><p>{tc('states.unableToLoadJournals')}</p></div> : null}
      {loading ? <div className="empty-state" role="status"><p>{tc('states.loadingJournals')}</p></div> : null}
      {!error && !loading && items.length === 0 ? <div className="empty-state"><p>{tc('states.noJournals')}</p></div> : null}
      {items.length > 0 ? (
        <ul className="results-list">
          {items.map((v) => {
            const meta = segments(v);
            return (
              <li className="result-item" key={v.id}>
                <h3 className="result-title">
                  <LocaleLink className="result-link" href={`/venues/${v.id}`}>{v.name || tc('entities.nameUnavailable')}</LocaleLink>
                </h3>
                {meta.length > 0 ? (
                  <p className="result-meta">
                    {meta.map((text, index) => (
                      <Fragment key={index}>
                        {index > 0 ? <span className="meta-separator" aria-hidden="true">•</span> : null}
                        <span className="result-field">{text}</span>
                      </Fragment>
                    ))}
                  </p>
                ) : null}
                {v.openAccess || v.diamond || v.doaj || v.scielo || v.scopus ? (
                  <p className="result-meta result-badges">
                    {v.openAccess ? <span className="badge open-access">{tc('meta.openAccess')}</span> : null}
                    {v.diamond ? <span className="badge diamond">{tv('oaDiamond')}</span> : null}
                    {v.doaj ? <span className="badge doaj">{tv('doaj')}</span> : null}
                    {v.scielo ? <span className="badge scielo">SciELO</span> : null}
                    {v.scopus ? <span className="badge scopus">{tv('indexedScopus')}</span> : null}
                  </p>
                ) : null}
                {v.summary ? <p className="result-abstract">{v.summary}</p> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      {paginated ? <Pagination previous={page > 1 ? pageHref(page - 1) : undefined} next={state?.hasNext ? pageHref(page + 1) : undefined} /> : null}
    </div>
  );
}
