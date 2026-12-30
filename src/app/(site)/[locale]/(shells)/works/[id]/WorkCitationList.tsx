'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { WorkResultList } from '@/components/common/WorkResultItem';
import { actGetWorkCitations, actGetWorkReferences } from '@/lib/actions';
import { formatMetadataAuthors } from '@/lib/works';

type Props = {
  workId: string;
  kind: 'citations' | 'references';
  initialItems: any[];
  total: number;
};

const EMBEDDED_LIMIT = 100;

const idOf = (item: any) => (item?.id !== null && item?.id !== undefined ? String(item.id) : '');

export default function WorkCitationList({ workId, kind, initialItems, total }: Props) {
  const t = useTranslations();
  const [items, setItems] = useState<any[]>(initialItems);
  const [nextPage, setNextPage] = useState(kind === 'citations' ? 2 : 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [exhausted, setExhausted] = useState(initialItems.length < EMBEDDED_LIMIT);
  const seenRef = useRef<Set<string>>(new Set(initialItems.map(idOf).filter(Boolean)));

  const pickAuthors = (item: any) => {
    const names = formatMetadataAuthors(item);
    if (names) return names;
    const count = Number(item?.authors_count);
    return Number.isFinite(count) && count > 0 ? t('common.meta.authorsCount', { count }) : '';
  };

  const hasMore = !exhausted && items.length < total;

  const loadMore = async () => {
    setLoading(true);
    setError(false);
    try {
      const load = kind === 'citations' ? actGetWorkCitations : actGetWorkReferences;
      const fresh: any[] = [];
      let page = nextPage;
      let hasNext = true;
      while (hasNext && fresh.length < 25) {
        const res = await load(workId, page);
        page += 1;
        hasNext = res.hasNext && res.items.length > 0;
        res.items.forEach((item: any) => {
          const key = idOf(item);
          if (key && seenRef.current.has(key)) return;
          if (key) seenRef.current.add(key);
          fresh.push(item);
        });
      }
      setItems((prev) => [...prev, ...fresh]);
      setNextPage(page);
      if (!hasNext) setExhausted(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <WorkResultList items={items} pickAuthors={pickAuthors} />
      {error ? <div className="empty-state" role="status"><p>{t('common.states.unableToLoadWorks')}</p></div> : null}
      {hasMore ? (
        <nav className="pagination-nav" aria-label={t('common.labels.pagination')}>
          <button type="button" className="pagination-btn btn-positive" onClick={loadMore} disabled={loading}>
            {loading ? t('common.states.loadingWorks') : t('common.actions.loadMore')}
          </button>
        </nav>
      ) : null}
    </>
  );
}
