/**
 * Extracts the numeric course number from an RGPV subject code (e.g. "ES301" -> 301, "CS-502" -> 502)
 * so subjects always sort in numerical order (301, 302, 303, 304, 305) regardless of letter prefix.
 */
export function extractSubjectNumber(subjectCode: string): number {
  const match = subjectCode.match(/(\d+)/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

export function compareSubjectCodes(aCode: string, bCode: string): number {
  const numA = extractSubjectNumber(aCode);
  const numB = extractSubjectNumber(bCode);
  if (numA !== numB) {
    return numA - numB;
  }
  return aCode.localeCompare(bCode);
}

export function sortSubjectsByCode<T extends { subject_code: string }>(
  subjects: T[]
): T[] {
  return [...subjects].sort((a, b) =>
    compareSubjectCodes(a.subject_code, b.subject_code)
  );
}
