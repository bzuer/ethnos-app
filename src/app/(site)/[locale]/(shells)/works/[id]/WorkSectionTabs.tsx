import type { ReactNode } from 'react';
import SectionTabs, { type SectionTabDescriptor } from '@/components/common/SectionTabs';

type Props = {
  ariaLabel: string;
  abstractLabel: string;
  citationsLabel: string;
  referencesLabel: string;
  relatedLabel: string;
  filesLabel: string;
  abstract?: ReactNode;
  citations?: ReactNode;
  references?: ReactNode;
  related?: ReactNode;
  files?: ReactNode;
};

export default function WorkSectionTabs({
  ariaLabel,
  abstractLabel,
  citationsLabel,
  referencesLabel,
  relatedLabel,
  filesLabel,
  abstract,
  citations,
  references,
  related,
  files
}: Props) {
  const tabs: SectionTabDescriptor[] = [];
  if (abstract) tabs.push({ key: 'abstract', label: abstractLabel, content: abstract });
  if (citations) tabs.push({ key: 'citations', label: citationsLabel, content: citations });
  if (references) tabs.push({ key: 'references', label: referencesLabel, content: references });
  if (related) tabs.push({ key: 'related', label: relatedLabel, content: related });
  if (files) tabs.push({ key: 'files', label: filesLabel, content: files });
  return <SectionTabs ariaLabel={ariaLabel} tabs={tabs} />;
}
