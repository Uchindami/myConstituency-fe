export type ConstituencySummary = {
  id: string;
  slug: string;
  code?: string;
  name: string;
  region: string;
  boundarySetCode: string;
};

export function searchConstituencySummaries(
  constituencies: ConstituencySummary[],
  query: string,
): ConstituencySummary[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) return constituencies;

  return constituencies.filter((constituency) =>
    [constituency.name, constituency.region, constituency.code]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );
}
