import { useTranslations } from 'next-intl';

type Props = {
  years: { year: number; count: number }[];
};

const SLOT = 24;
const BAR = 16;

export default function WorkCitationYears({ years }: Props) {
  const t = useTranslations('works.detail.citationYears');
  if (!years.length) return null;
  const peak = Math.max(...years.map(({ count }) => count));
  const caption = t('caption', {
    from: String(years[0].year),
    to: String(years[years.length - 1].year),
    total: years.reduce((sum, { count }) => sum + count, 0),
    peak
  });
  return (
    <figure className="citation-years">
      <svg role="img" aria-label={caption} width={years.length * SLOT} viewBox={`0 0 ${years.length * SLOT} ${peak}`} preserveAspectRatio="none">
        {years.map(({ year, count }, index) => (
          <g key={year}>
            <title>{t('year', { year: String(year), count })}</title>
            <rect className="citation-years-slot" x={index * SLOT} y={0} width={SLOT} height={peak} />
            <rect className="citation-years-bar" x={index * SLOT + (SLOT - BAR) / 2} y={peak - count} width={BAR} height={count} />
          </g>
        ))}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
