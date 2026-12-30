import { Fragment, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import LocaleLink from '@/components/common/LocaleLink';
import ListToggleBadge from '@/components/common/ListToggleBadge';
import { formatNumber } from '@/lib/format';
import {
  formatMetadataAuthors,
  formatMetadataType,
  formatMetadataVenue,
  getWorkAbstractSnippet,
  getWorkOpenAccessDoiUrl,
  isWorkOpenAccess
} from '@/lib/works';
import { toListItem } from '@/lib/work-export';

type WorkResultItemProps = {
  item: any;
  showVenue?: boolean;
  showAuthors?: boolean;
  titleMaxLength?: number;
  pickAuthors?: (item: any) => string;
};

const Separator = () => <span className="meta-separator" aria-hidden="true">•</span>;

export function WorkResultItem({
  item,
  showVenue = true,
  showAuthors = true,
  titleMaxLength = 0,
  pickAuthors
}: WorkResultItemProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const id = item?.id ?? null;
  const rawTitle = item?.title || '';
  const displayTitle = titleMaxLength > 0 && rawTitle.length > titleMaxLength
    ? `${rawTitle.slice(0, titleMaxLength)}…`
    : (rawTitle || t('entities.titleUnavailable'));
  const openAccess = isWorkOpenAccess(item);
  const authors = (pickAuthors ? pickAuthors(item) : formatMetadataAuthors(item)) || t('entities.authorUnknown');
  const role = item?.authorship?.role && item.authorship.role !== 'AUTHOR' ? String(item.authorship.role) : '';
  const type = formatMetadataType(item?.type || '');
  const venue = showVenue ? formatMetadataVenue(item, 35) : '';
  const year = item?.publication_year || item?.year || '';
  const abstract = getWorkAbstractSnippet(item);
  const citedByCount = Number(item?.cited_by_count);
  const referencesCount = Number(item?.references_count);
  const openAccessHref = openAccess ? getWorkOpenAccessDoiUrl(item) : '';
  const metaParts: ReactNode[] = [];
  if (showAuthors) metaParts.push(authors);
  if (role) metaParts.push(role);
  if (type) metaParts.push(type);
  if (venue) metaParts.push(venue);
  if (year) metaParts.push(year);
  if (Number.isFinite(citedByCount) && citedByCount > 0) metaParts.push(`${t('meta.citedBy')}: ${formatNumber(citedByCount, locale)}`);
  if (Number.isFinite(referencesCount) && referencesCount > 0) metaParts.push(`${t('meta.references')}: ${formatNumber(referencesCount, locale)}`);
  return (
    <li className="result-item">
      <h3 className="result-title">
        {id ? <LocaleLink className="result-link" href={`/works/${id}`}>{displayTitle}</LocaleLink> : displayTitle}
      </h3>
      <p className="result-meta">
        {openAccess ? (
          <>
            {openAccessHref ? (
              <a className="badge open-access badge-link" href={openAccessHref} target="_blank" rel="noopener noreferrer">{t('meta.openAccess')}</a>
            ) : (
              <span className="badge open-access">{t('meta.openAccess')}</span>
            )}
            {metaParts.length ? <Separator /> : null}
          </>
        ) : null}
        {metaParts.map((part, idx) => (
          <Fragment key={idx}>
            {idx > 0 ? <Separator /> : null}
            <span className="result-field">{part}</span>
          </Fragment>
        ))}
      </p>
      {id ? (
        <p className="result-meta result-badges">
          <ListToggleBadge
            item={{ ...toListItem(item), id }}
            labels={{ add: t('actions.addToList'), inList: t('actions.inList'), remove: t('actions.removeFromList'), added: t('messages.added'), removed: t('messages.itemRemoved') }}
          />
        </p>
      ) : null}
      {abstract ? <p className="result-abstract">{abstract}</p> : null}
    </li>
  );
}

type WorkResultListProps = Omit<WorkResultItemProps, 'item'> & { items: any[]; emptyLabel?: string };

export function WorkResultList({ items, emptyLabel, ...itemProps }: WorkResultListProps) {
  if (!items || items.length === 0) {
    return emptyLabel ? <div className="empty-state"><p>{emptyLabel}</p></div> : null;
  }
  return (
    <ul className="results-list">
      {items.map((item: any, idx: number) => (
        <WorkResultItem key={item?.id ?? idx} item={item} {...itemProps} />
      ))}
    </ul>
  );
}
