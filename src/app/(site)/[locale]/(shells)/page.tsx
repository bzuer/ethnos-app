import { getTranslations } from 'next-intl/server';
import LocaleLink from '@/components/common/LocaleLink';
import SearchAutocomplete from '@/components/common/SearchAutocomplete';
import { getHomeRecentWorks, getHomeTopVenues } from '@/lib/endpoints';
import { buildPageMetadata } from '@/i18n/metadata';
import { localizedPath } from '@/i18n/paths';
import type { Locale } from '@/i18n/config';
import { formatMetadataAuthors } from '@/lib/works';

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  return buildPageMetadata(props.params, 'metadata.home', '/', { absoluteTitle: true });
}

export default async function HomePage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  const searchAction = localizedPath(locale as Locale, '/search/results');
  const [recent, venues] = await Promise.all([
    getHomeRecentWorks(20, 100).catch(() => []),
    getHomeTopVenues(15).catch(() => [])
  ]);
  const t = await getTranslations({ locale });
  return (
    <div className="page-header" aria-labelledby="page-title">
      <h1 className="page-title" id="page-title">{t('home.title')}</h1>
      <section aria-labelledby="search-section">
        <h2 className="title-section" id="search-section">{t('home.searchSection')}</h2>
        <form className="search-form" role="search" action={searchAction} method="get">
          <SearchAutocomplete inputId="search-input" inputName="q" placeholder={t('common.placeholders.homeSearch')} ariaLabel={t('common.aria.searchInput')} />
          <button className="search-btn" type="submit" aria-label={t('common.aria.searchButton')}>{t('common.actions.search')}</button>
        </form>
      </section>

      <section aria-labelledby="recent-updates">
        <h2 className="title-section" id="recent-updates">{t('home.updatesSection')}</h2>
        <div className="table-block">
          <table className="data-table recent-items-table" aria-describedby="recent-updates">
            <caption className="sr-only">{t('home.updatesCaption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('common.table.title')}</th>
                <th scope="col">{t('common.table.authors')}</th>
                <th scope="col">{t('common.table.year')}</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((w: any) => {
                const authors = formatMetadataAuthors(w);
                const year = w.publication_year || '';
                return (
                  <tr key={w.id}>
                    <td><LocaleLink className="table-link" href={`/works/${w.id}`}>{w.title || t('common.entities.titleUnavailable')}</LocaleLink></td>
                    <td>{authors || t('common.entities.authorUnknown')}</td>
                    <td>{year}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="action-links">
            <LocaleLink href="/search/results" className="action-btn btn-positive">{t('common.actions.browseWorks')}</LocaleLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="venues-list">
        <h2 className="title-section" id="venues-list">{t('home.venuesSection')}</h2>
        <div className="table-block">
          <table className="data-table homepage-venues-table" aria-describedby="venues-list">
            <caption className="sr-only">{t('home.venuesCaption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('common.table.journal')}</th>
                <th scope="col">{t('common.table.publisher')}</th>
                <th scope="col">{t('common.table.coverage')}</th>
              </tr>
            </thead>
            <tbody>
              {venues.map((v: any) => (
                <tr key={v.id}>
                  <td><LocaleLink className="table-link" href={`/venues/${v.id}`}>{v.name || t('common.entities.nameUnavailable')}</LocaleLink></td>
                  <td>{v.publisher?.name || t('common.entities.publisherUnknown')}</td>
                  <td>{v.coverage_start_year && v.coverage_end_year ? `${v.coverage_start_year}-${v.coverage_end_year}` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="action-links">
            <LocaleLink href="/venues" className="action-btn btn-positive">{t('common.actions.seeJournals')}</LocaleLink>
          </div>
        </div>
      </section>
    </div>
  );
}
