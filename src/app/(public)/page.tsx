import { getSelectorBootstrapData } from '@/services/repository';
import { PaperSelectorFlow } from '@/components/selector/PaperSelectorFlow';

export const revalidate = 60;

export default async function HomePage() {
  const data = await getSelectorBootstrapData();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <PaperSelectorFlow
        years={data.years}
        branches={data.branches}
        semesters={data.semesters}
        examTypes={data.examTypes}
        subjects={data.subjects}
        papers={data.papers}
        loadError={data.loadError}
        failedTables={data.failedTables}
      />
    </div>
  );
}
