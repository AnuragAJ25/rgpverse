import type { Metadata } from 'next';
import { getSubjectBySlug } from '@/services/repository';
import { SubjectExamPageView } from '@/components/question-papers/SubjectExamPageView';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject } = await params;
  const data = await getSubjectBySlug(subject);
  if (!data) return { title: 'Mid Sem 2 Papers' };
  return {
    title: `${data.subject.subject_code} ${data.subject.name} — Mid Sem 2`,
    description: `View Mid Sem 2 question papers for ${data.subject.name} (${data.subject.subject_code}).`,
  };
}

export default async function SubjectMidSem2Page({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  return <SubjectExamPageView subjectSlug={subject} examCode="mid_sem_2" />;
}
