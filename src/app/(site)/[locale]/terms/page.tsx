import { getTranslations } from 'next-intl/server';
import DocArticle from '@/components/common/DocArticle';
import DocContents from '@/components/common/DocContents';
import { buildPageMetadata, resolveLocale } from '@/i18n/metadata';
import { getLegalDocument } from '@/lib/docs';

export const dynamic = 'force-static';
export const revalidate = false;

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  return buildPageMetadata(props.params, 'metadata.terms', '/terms');
}

export default async function TermsPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'layout.footer' });
  const legal = await getTranslations({ locale, namespace: 'legal' });
  const document = await getLegalDocument('terms', resolveLocale(locale));
  return (
    <div className="page-header" aria-labelledby="page-title">
      <h1 className="page-title" id="page-title">{t('terms')}</h1>
      <DocContents outline={document.outline} label={legal('contents')} />
      <DocArticle blocks={document.blocks} />
    </div>
  );
}
