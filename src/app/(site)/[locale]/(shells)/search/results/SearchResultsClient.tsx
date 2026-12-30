'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import LocaleLink from '@/components/common/LocaleLink';
import Pagination from '@/components/common/Pagination';
import SearchForm from '@/components/common/SearchForm';
import { WorkResultItem } from '@/components/common/WorkResultItem';
import { usePathname } from '@/i18n/routing';
import { actSearchWorks, type WorksSearchPage } from '@/lib/actions';

type Props = {
  formAction: string;
};

const FILTER_KEYS = ['work_type', 'author', 'venue', 'subject', 'year_from', 'year_to', 'language', 'open_access', 'cited_by_min', 'cited_by_max'] as const;
type FilterKey = typeof FILTER_KEYS[number];
const FILTER_LABEL_KEYS: Record<FilterKey, string> = {
  work_type: 'common.labels.type',
  author: 'common.labels.author',
  venue: 'common.labels.venue',
  subject: 'common.labels.subject',
  year_from: 'common.labels.yearFrom',
  year_to: 'common.labels.yearTo',
  language: 'common.labels.language',
  open_access: 'common.labels.openAccess',
  cited_by_min: 'common.labels.citedByMin',
  cited_by_max: 'common.labels.citedByMax'
};

const EMPTY_PAGE: WorksSearchPage = { items: [], page: 1, hasNext: false, total: null, totalPages: null };

export default function SearchResultsClient({ formAction }: Props) {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [state, setState] = useState<WorksSearchPage>(EMPTY_PAGE);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refineOpen, setRefineOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const params = useMemo(() => {
    const result: Record<string, string> = {};
    if (searchParams) {
      searchParams.forEach((value, key) => {
        if (value !== undefined && value !== null && String(value) !== '') result[key] = String(value);
      });
    }
    return result;
  }, [searchParams]);

  const page = params.page || '1';
  const limit = params.limit || '20';
  const query = mounted ? (params.q || '') : '';
  const activeFilters = useMemo(() => (mounted ? readActiveFilters(params) : []), [params, mounted]);
  const noParams = !query && activeFilters.length === 0;
  const hasUserInput = Boolean(query) || activeFilters.length > 0;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const response = await actSearchWorks({ ...params, page, limit });
        if (cancelled) return;
        setState(response);
      } catch {
        if (cancelled) return;
        setLoadError(true);
        setState(EMPTY_PAGE);
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [params, page, limit]);

  const buildPagedHref = (nextPage: number) => {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => next.set(k, String(v)));
    next.set('page', String(Math.max(1, nextPage)));
    return `${pathname}?${next.toString()}`;
  };
  const buildFilteredHref = (omitKey: string) => {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (k !== omitKey && k !== 'page') next.set(k, String(v)); });
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };
  const clearAllHref = pathname;

  const prevHref = state.page > 1 ? buildPagedHref(state.page - 1) : undefined;
  const nextHref = state.hasNext ? buildPagedHref(state.page + 1) : undefined;

  const totalLabel = state.total ? t('results.total', { count: state.total }) : '';
  const pagePositionLabel = state.totalPages && state.items.length ? t('results.pagePosition', { page: state.page, totalPages: state.totalPages }) : '';

  const showNoResults = !loading && !loadError && state.items.length === 0 && hasUserInput;
  const showStartPrompt = !loading && !loadError && noParams && state.items.length === 0;

  return (
    <div className="page-header" aria-labelledby="page-title">
      <h1 className="page-title" id="page-title">{t('results.title')}</h1>

      <section aria-labelledby="results-summary-heading">
        <h2 className="sr-only" id="results-summary-heading">{t('results.summaryHeading')}</h2>
        <div className="results-summary" role="region" aria-live="polite">
          {query ? (
            <p className="results-summary-query">
              {t.rich('results.queryEcho', { query, strong: (chunks) => <strong>{chunks}</strong> })}
            </p>
          ) : null}
          {!loading && !loadError && totalLabel ? (
            <p className="results-summary-stats">
              <span className="results-summary-total">{totalLabel}</span>
              {pagePositionLabel ? (
                <>
                  <span className="meta-separator" aria-hidden="true">•</span>
                  <span>{pagePositionLabel}</span>
                </>
              ) : null}
            </p>
          ) : null}
          {activeFilters.length > 0 ? (
            <div className="active-filters" aria-labelledby="active-filters-heading">
              <h3 className="sr-only" id="active-filters-heading">{t('results.activeFiltersHeading')}</h3>
              <ul className="filter-chips" role="list">
                {activeFilters.map(({ key, value }) => {
                  const display = formatFilterValue(key, value, t);
                  return (
                    <li key={`${key}-${value}`} className="filter-chip">
                      <span className="filter-chip-label">{t(FILTER_LABEL_KEYS[key])}</span>
                      <span className="filter-chip-value">{display}</span>
                      <LocaleLink
                        className="filter-chip-remove"
                        href={buildFilteredHref(key)}
                        aria-label={t('results.removeFilter', { label: `${t(FILTER_LABEL_KEYS[key])} ${display}` })}
                      >
                        ×
                      </LocaleLink>
                    </li>
                  );
                })}
                <li className="filter-chip-clear-all">
                  <LocaleLink className="action-link" href={clearAllHref}>
                    {t('results.clearAllFilters')}
                  </LocaleLink>
                </li>
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="refine-heading">
        <h2 className="title-section" id="refine-heading">
          <button
            type="button"
            className="section-toggle"
            aria-expanded={refineOpen}
            aria-controls="refine-panel"
            onClick={() => setRefineOpen((o) => !o)}
          >
            <span aria-hidden="true">{refineOpen ? '▾' : '▸'}</span> {t('results.refineHeading')}
          </button>
        </h2>
        <div id="refine-panel" hidden={!refineOpen}>
          <SearchForm key={mounted && searchParams ? searchParams.toString() : ''} action={formAction} autocompleteId="refine-q" embedded />
        </div>
      </section>

      <section aria-labelledby="results-list-heading" aria-busy={loading}>
        <h2 className="sr-only" id="results-list-heading">{t('results.itemsHeading')}</h2>
        {loadError ? (
          <div className="empty-state" role="status"><p>{t('common.states.unableToLoadWorks')}</p></div>
        ) : null}
        {loading && state.items.length === 0 ? (
          <div className="empty-state" role="status"><p>{t('common.states.loadingWorks')}</p></div>
        ) : null}
        {showStartPrompt ? (
          <div className="empty-state">
            <p>{t('results.startPrompt')}</p>
            <p>{t('results.startPromptTip')}</p>
          </div>
        ) : null}
        {showNoResults ? (
          <div className="empty-state">
            <p>{t('results.noResults')}</p>
            <p>{t('results.noResultsTip')}</p>
          </div>
        ) : null}
        <ul className="results-list">
          {state.items.map((it: any) => (
            <WorkResultItem key={it.id} item={it} />
          ))}
        </ul>
        <Pagination previous={prevHref} next={nextHref} info={pagePositionLabel} />
      </section>
    </div>
  );
}

function readActiveFilters(params: Record<string, string>) {
  return FILTER_KEYS.filter((key) => params[key]).map((key) => ({ key, value: params[key] }));
}

function formatFilterValue(key: FilterKey, value: string, t: ReturnType<typeof useTranslations>) {
  if (key === 'open_access') return value === 'true' ? t('common.values.yes') : value === 'false' ? t('common.values.no') : value;
  return value;
}
