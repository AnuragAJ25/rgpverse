import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  Clock,
  CheckCircle2,
  Layers,
  Upload,
} from 'lucide-react';
import { getBranchSemesterDetail } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { SITE_URL } from '@/lib/site-config';

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ branch: string; semester: string }>;
}): Promise<Metadata> {
  const { branch, semester } = await params;
  const data = await getBranchSemesterDetail(branch, semester);
  if (!data) return { title: 'Semester Not Found' };
  return {
    title: `${data.branch.code} ${data.semester.name} RGPV Question Papers`,
    description: `Browse verified RGPV theory subjects and Mid-Sem 1 & Mid-Sem 2 question papers for ${data.branch.name} ${data.semester.name}.`,
    alternates: {
      canonical: `${SITE_URL}/branches/${branch}/semesters/${semester}`,
    },
  };
}

export default async function BranchSemesterPage({
  params,
}: {
  params: Promise<{ branch: string; semester: string }>;
}) {
  const { branch: branchSlug, semester: semesterSlug } = await params;
  const data = await getBranchSemesterDetail(branchSlug, semesterSlug);

  if (!data) {
    notFound();
  }

  const midSem1Type = data.examTypes.find((e) => e.code === 'mid_sem_1');
  const midSem2Type = data.examTypes.find((e) => e.code === 'mid_sem_2');

  const countPapers = (subjectId: string, examTypeId?: string) => {
    if (!examTypeId) return 0;
    return data.papers.filter(
      (p) => p.subject_id === subjectId && p.examination_type_id === examTypeId
    ).length;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          ...(data.semester.academic_years
            ? [
                {
                  label: data.semester.academic_years.name,
                  href: `/years/${data.semester.academic_years.slug}`,
                },
              ]
            : []),
          { label: data.branch.code, href: `/branches/${data.branch.slug}` },
          { label: data.semester.name },
        ]}
        backHref={`/branches/${data.branch.slug}`}
        backLabel={data.branch.code}
      />

      <div className="mb-8 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="nb-badge bg-[#B8E0F5]">{data.branch.code}</span>
          <span className="nb-badge bg-[#FFD43B]">{data.semester.name}</span>
        </div>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          {data.branch.name} — {data.semester.name}
        </h1>
        <p className="text-[#525252]">
          Select a subject below to choose Mid Sem 1 or Mid Sem 2 question
          papers. Only theory subjects with Mid-Sem exam marks are listed.
        </p>
      </div>

      {/* Semester-level pending verification */}
      {data.semester.verification_status === 'pending_verification' ? (
        <div className="nb-card bg-[#FFD43B]/25 p-8 text-center space-y-3">
          <Clock className="w-10 h-10 mx-auto" />
          <h2 className="font-heading font-bold text-2xl">
            {data.semester.name} Mapping Pending Verification
          </h2>
          <p className="text-sm text-[#525252] max-w-xl mx-auto">
            {data.semester.notes ||
              'Official RGPV scheme screenshots for this semester have not been supplied yet. Subjects will be published once verified by an administrator.'}
          </p>
        </div>
      ) : data.schemes.length === 0 ? (
        <div className="nb-card bg-white p-8 text-center space-y-3">
          <Clock className="w-10 h-10 mx-auto text-[#525252]" />
          <h2 className="font-heading font-bold text-xl">
            No Verified Scheme Mapping Yet
          </h2>
          <p className="text-sm text-[#525252] max-w-lg mx-auto">
            This branch and semester combination does not have a verified RGPV
            scheme configured yet.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {data.schemes.map((scheme) => {
            const schemeSubjects = data.subjects.filter(
              (s) => s.scheme_id === scheme.id
            );

            return (
              <section key={scheme.id} className="space-y-4">
                <div className="nb-card bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Layers className="w-4 h-4" />
                      <h2 className="font-heading font-bold text-lg">
                        {scheme.name}
                      </h2>
                      {scheme.admission_year_label && (
                        <span className="nb-badge bg-[#F7F6F2]">
                          {scheme.admission_year_label}
                        </span>
                      )}
                    </div>
                    {scheme.notes && (
                      <p className="text-xs text-[#525252]">{scheme.notes}</p>
                    )}
                  </div>

                  {scheme.verification_status === 'verified' ? (
                    <span className="nb-badge bg-[#A7E8BD]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified Scheme
                    </span>
                  ) : (
                    <span className="nb-badge bg-[#FFD43B]">
                      <Clock className="w-3.5 h-3.5" /> Pending Verification
                    </span>
                  )}
                </div>

                {scheme.verification_status === 'pending_verification' ||
                schemeSubjects.length === 0 ? (
                  <div className="nb-card bg-[#FFD43B]/20 p-6">
                    <p className="text-sm font-medium">
                      This scheme is currently marked as{' '}
                      <strong>Pending Verification</strong>. No subjects are
                      published until an administrator confirms the official RGPV
                      scheme mapping.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {schemeSubjects.map((subject) => {
                      const ms1Count = countPapers(subject.id, midSem1Type?.id);
                      const ms2Count = countPapers(subject.id, midSem2Type?.id);

                      return (
                        <Link
                          key={subject.id}
                          href={`/subjects/${subject.slug}`}
                          className="nb-card nb-card-interactive p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="nb-badge bg-[#FFD43B]">
                                {subject.subject_code}
                              </span>
                              {subject.is_elective && (
                                <span className="nb-badge bg-[#B8E0F5]">
                                  Elective
                                </span>
                              )}
                            </div>

                            <h3 className="font-heading font-bold text-lg leading-snug">
                              {subject.name}
                            </h3>

                            {subject.is_elective &&
                              Array.isArray(subject.elective_options) &&
                              subject.elective_options.length > 0 && (
                                <div className="pt-1">
                                  <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#525252] mb-1">
                                    Elective Options:
                                  </p>
                                  <ul className="text-xs text-[#525252] space-y-0.5 list-disc list-inside">
                                    {subject.elective_options.map((opt) => (
                                      <li key={opt}>{opt}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                          </div>

                          <div className="pt-3 border-t-2 border-[#171717] flex items-center justify-between gap-2 text-xs font-heading font-bold">
                            <div className="flex items-center gap-2">
                              {data.semester.semester_number === 7 ||
                              data.semester.semester_number === 8 ? (
                                <span className="px-2 py-0.5 bg-[#F7F6F2] border border-[#171717] rounded">
                                  Mid Sem: {ms1Count + ms2Count}
                                </span>
                              ) : (
                                <>
                                  {subject.has_mid_sem_1 && (
                                    <span className="px-2 py-0.5 bg-[#F7F6F2] border border-[#171717] rounded">
                                      MS-1: {ms1Count}
                                    </span>
                                  )}
                                  {subject.has_mid_sem_2 && (
                                    <span className="px-2 py-0.5 bg-[#F7F6F2] border border-[#171717] rounded">
                                      MS-2: {ms2Count}
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1">
                              Open <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Contribution prompt */}
      <div className="mt-12 nb-card bg-[#B8E0F5] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 shrink-0" />
          <p className="text-sm font-medium">
            Have a question paper for {data.branch.code} {data.semester.name}?
            Help your batchmates by uploading it.
          </p>
        </div>
        <Link href="/contribute" className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs">
          <Upload className="w-4 h-4" /> Contribute Paper
        </Link>
      </div>

      <NativeBannerAd className="mt-10" />
    </div>
  );
}
