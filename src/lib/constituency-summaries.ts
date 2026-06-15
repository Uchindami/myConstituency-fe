import type { MockConstituency } from "@/data/mock/constituencies";

export type ConstituencySummary = {
  id: string;
  name: string;
  district: string;
  region: string;
  wards: string[];
  wardCount: number;
  latestYear?: number;
  latestWinner?: string;
  latestParty?: string;
  latestShare?: number;
  registeredVoters2025?: number;
  boundaryVersion: string;
  sourceCount: number;
};

export function summarizeConstituency(
  constituency: MockConstituency,
): ConstituencySummary {
  const latestResult = [...constituency.results].sort(
    (left, right) => right.electionYear - left.electionYear,
  )[0];

  return {
    id: constituency.id,
    name: constituency.name,
    district: constituency.district,
    region: constituency.region,
    wards: constituency.wards,
    wardCount: constituency.wards.length,
    latestYear: latestResult?.electionYear,
    latestWinner: latestResult?.winner.name,
    latestParty: latestResult?.winner.party,
    latestShare: latestResult?.winner.voteShare,
    registeredVoters2025: constituency.voterRegistration2025?.registeredVoters,
    boundaryVersion: constituency.boundaryVersion,
    sourceCount:
      (constituency.sources?.length ?? 0) +
      (constituency.voterRegistration2025?.sources.length ?? 0) +
      constituency.results.reduce(
        (total, result) =>
          total + (result.sources?.length ?? 0) + (result.sourceRecordIds?.length ?? 0),
        0,
      ),
  };
}

export function searchConstituencySummaries(
  constituencies: ConstituencySummary[],
  query: string,
): ConstituencySummary[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) return constituencies;

  return constituencies.filter((constituency) =>
    [
      constituency.name,
      constituency.district,
      constituency.region,
      constituency.latestParty,
      ...constituency.wards,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );
}
