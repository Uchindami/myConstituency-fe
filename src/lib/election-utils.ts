import type {
  BoundaryVersion,
  ElectionResult,
  MockConstituency,
} from "@/data/mock/constituencies";

export function getConstituencyById(
  id: string,
  constituencies: MockConstituency[],
): MockConstituency | undefined {
  return constituencies.find((constituency) => constituency.id === id);
}

export function getElectionYears(constituency: MockConstituency): number[] {
  return constituency.results
    .map((result) => result.electionYear)
    .sort((left, right) => left - right);
}

export function getLatestElection(
  constituency: MockConstituency,
): ElectionResult | undefined {
  return [...constituency.results].sort(
    (left, right) => right.electionYear - left.electionYear,
  )[0];
}

export function hasBoundaryEraChange(results: ElectionResult[]): boolean {
  const boundaryVersions = new Set<BoundaryVersion>(
    results.map((result) => result.boundaryVersion),
  );

  return boundaryVersions.size > 1;
}

export function getVoteShareSummary(result: ElectionResult): string {
  const runnerUp = result.candidates.find((candidate) => !candidate.isWinner);
  const winner = result.winner;
  const runnerUpText = runnerUp
    ? ` ${runnerUp.party} followed with ${runnerUp.voteShare.toFixed(1)}%.`
    : "";

  return `${winner.party} won in ${result.electionYear} with ${winner.voteShare.toFixed(1)}% of valid votes.${runnerUpText}`;
}
