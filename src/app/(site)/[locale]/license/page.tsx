import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getTranslations } from 'next-intl/server';
import DocArticle from '@/components/common/DocArticle';
import { buildPageMetadata } from '@/i18n/metadata';
import { parseMarkdown } from '@/lib/markdown';

export const dynamic = 'force-static';
export const revalidate = false;

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  return buildPageMetadata(props.params, 'metadata.license', '/license');
}

export default async function LicensePage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'layout.footer' });
  const blocks = parseMarkdown(await readFile(path.join(process.cwd(), 'LICENSE'), 'utf8')).slice(1);
  return (
    <div className="page-header" aria-labelledby="page-title">
      <h1 className="page-title" id="page-title">{t('license')}</h1>
      <DocArticle blocks={blocks} lang="en" />
    </div>
  );
}
