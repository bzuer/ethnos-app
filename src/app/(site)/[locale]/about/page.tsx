import { getTranslations } from 'next-intl/server';
import DocArticle from '@/components/common/DocArticle';
import { buildPageMetadata, resolveLocale } from '@/i18n/metadata';
import { getAboutDocument } from '@/lib/docs';

export const dynamic = 'force-static';
export const revalidate = false;

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  return buildPageMetadata(props.params, 'metadata.about', '/about');
}

export default async function AboutPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'layout.footer' });
  const document = await getAboutDocument(resolveLocale(locale));
  return (
    <div className="page-header" aria-labelledby="page-title">
      <h1 className="page-title" id="page-title">{t('about')}</h1>
      <DocArticle blocks={document.blocks} />
    </div>
  );
}
