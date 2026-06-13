import { scaleBand, scaleLinear } from "d3";
import type { ElectionResult } from "@/data/mock/constituencies";

export type DominanceTimelinePoint = {
  year: number;
  party: string;
  winnerName: string;
  voteShare: number;
};

export type VoteSwingPoint = {
  year: number;
  winnerParty: string;
  winnerShare: number;
  runnerUpParty?: string;
  runnerUpShare?: number;
  margin: number;
};

export function buildDominanceTimeline(
  results: ElectionResult[],
): DominanceTimelinePoint[] {
  return [...results]
    .sort((left, right) => left.electionYear - right.electionYear)
    .map((result) => ({
      year: result.electionYear,
      party: result.winner.party,
      winnerName: result.winner.name,
      voteShare: result.winner.voteShare,
    }));
}

export function buildVoteSwing(results: ElectionResult[]): VoteSwingPoint[] {
  return [...results]
    .sort((left, right) => left.electionYear - right.electionYear)
    .map((result) => {
      const sortedCandidates = [...result.candidates].sort(
        (left, right) => right.voteShare - left.voteShare,
      );
      const winner = sortedCandidates[0];
      const runnerUp = sortedCandidates[1];

      return {
        year: result.electionYear,
        winnerParty: winner?.party ?? result.winner.party,
        winnerShare: winner?.voteShare ?? result.winner.voteShare,
        runnerUpParty: runnerUp?.party,
        runnerUpShare: runnerUp?.voteShare,
        margin: runnerUp
          ? (winner?.voteShare ?? result.winner.voteShare) - runnerUp.voteShare
          : winner?.voteShare ?? result.winner.voteShare,
      };
    });
}

export function createYearBandScale(years: number[], width: number) {
  return scaleBand<number>()
    .domain(years)
    .range([0, width])
    .paddingInner(0.32)
    .paddingOuter(0.16);
}

export function createPercentScale(height: number) {
  return scaleLinear().domain([0, 100]).range([height, 0]).nice();
}
