import { component$ } from "@builder.io/qwik";
import type { CandidateResult } from "@/data/mock/constituencies";
import { getPartyColor } from "@/lib/party-colors";
import { CandidateImage } from "./candidate-image";
import { PartyBar } from "./party-bar";

export const CandidateCard = component$<{
  candidate: CandidateResult;
  compact?: boolean;
}>(({ candidate, compact = false }) => {
  const partyColor = getPartyColor(candidate.party);

  return (
    <article
      class={[
        "grid gap-3 border-t editorial-rule pt-3",
        compact ? "" : "md:grid-cols-[1fr_160px] md:items-center",
      ]}
    >
      <div class="flex gap-3">
        {!compact && (
          <CandidateImage
            imageUrl={candidate.imageUrl}
            name={candidate.name}
            party={candidate.party}
          />
        )}
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 class="font-semibold">{candidate.name}</h3>
            <span class="text-sm font-semibold" style={{ color: partyColor }}>
              {candidate.party}
            </span>
            {candidate.isWinner && (
              <span class="text-xs uppercase tracking-[0.14em] text-[var(--color-muted)]">
                winner
              </span>
            )}
          </div>
          <div class={compact ? "mt-1" : "mt-2"}>
            <PartyBar
              label={`${candidate.name} vote share`}
              segments={[
                {
                  label: candidate.name,
                  party: candidate.party,
                  percentage: candidate.voteShare,
                },
              ]}
              heightClass={compact ? "h-1.5" : "h-2"}
            />
          </div>
        </div>
      </div>
      {!compact && (
        <p class="text-left font-semibold md:text-right">
          {candidate.votes.toLocaleString()}{" "}
          <span class="text-sm text-[var(--color-muted)]">
            ({candidate.voteShare.toFixed(1)}%)
          </span>
        </p>
      )}
      {compact && (
        <p class="text-sm text-[var(--color-muted)]">
          {candidate.votes.toLocaleString()} votes,{" "}
          {candidate.voteShare.toFixed(1)}%
        </p>
      )}
    </article>
  );
});
