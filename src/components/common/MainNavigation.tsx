'use client';

import LocaleLink from '@/components/common/LocaleLink';
import ReadingListCounter from '@/components/common/ReadingListCounter';
import { usePathname } from '@/i18n/routing';

type Props = {
  label: string;
  links: { home: string; search: string; journals: string; lists: string };
  listCounterLabel: string;
};

export default function MainNavigation({ label, links, listCounterLabel }: Props) {
  const pathname = usePathname();
  const current = (href: string) => (pathname === href ? 'page' : undefined);
  return (
    <nav className="main-navigation" aria-label={label}>
      <LocaleLink warm className="nav-breadcrumb" href="/" aria-current={current('/')}>{links.home}</LocaleLink>
      <span className="breadcrumb-separator" aria-hidden="true"> • </span>
      <LocaleLink warm className="nav-breadcrumb" href="/search" aria-current={current('/search')}>{links.search}</LocaleLink>
      <span className="breadcrumb-separator" aria-hidden="true"> • </span>
      <LocaleLink warm className="nav-breadcrumb" href="/venues" aria-current={current('/venues')}>{links.journals}</LocaleLink>
      <span className="breadcrumb-separator" aria-hidden="true"> • </span>
      <LocaleLink warm className="nav-breadcrumb" href="/lists" aria-current={current('/lists')} aria-describedby="reading-list-counter">
        {links.lists} <ReadingListCounter label={listCounterLabel} />
      </LocaleLink>
    </nav>
  );
}
