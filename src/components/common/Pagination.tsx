import { useTranslations } from 'next-intl';
import LocaleLink from '@/components/common/LocaleLink';

type Props = {
  previous?: string;
  next?: string;
  info?: string;
};

export default function Pagination({ previous, next, info }: Props) {
  const t = useTranslations('common');
  return (
    <nav className="pagination-nav" aria-label={t('labels.pagination')}>
      {previous ? (
        <LocaleLink className="pagination-btn btn-positive" href={previous} rel="prev">{t('actions.previous')}</LocaleLink>
      ) : (
        <button type="button" className="pagination-btn" disabled>{t('actions.previous')}</button>
      )}
      {info ? <span className="pagination-info">{info}</span> : null}
      {next ? (
        <LocaleLink className="pagination-btn btn-positive" href={next} rel="next">{t('actions.next')}</LocaleLink>
      ) : (
        <button type="button" className="pagination-btn" disabled>{t('actions.next')}</button>
      )}
    </nav>
  );
}
