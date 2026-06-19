import type { BoundaryVersion, ElectionResult } from "@/lib/civic-types";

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
