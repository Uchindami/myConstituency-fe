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
    <article class={["candidate-card", compact ? "" : "candidate-card-full"]}>
      <div class="candidate-main">
        {!compact && (
          <CandidateImage
            imageUrl={candidate.imageUrl}
            name={candidate.name}
            party={candidate.party}
          />
        )}
        <div class="candidate-body">
          <div class="row-baseline">
            <h3 class="font-semibold">{candidate.name}</h3>
            <span class="text-sm font-semibold" style={{ color: partyColor }}>
              {candidate.party}
            </span>
            {candidate.isWinner && <span class="badge">winner</span>}
          </div>
          <div class={compact ? "mt-xs" : "mt-sm"}>
            <PartyBar
              label={`${candidate.name} vote share`}
              segments={[
                {
                  label: candidate.name,
                  party: candidate.party,
                  percentage: candidate.voteShare,
                },
              ]}
              heightClass={compact ? "party-bar-xs" : "party-bar-sm"}
            />
          </div>
        </div>
      </div>
      {!compact && (
        <p class="candidate-votes">
          {candidate.votes.toLocaleString()}{" "}
          <span class="text-sm muted">({candidate.voteShare.toFixed(1)}%)</span>
        </p>
      )}
      {compact && (
        <p class="text-sm muted">
          {candidate.votes.toLocaleString()} votes,{" "}
          {candidate.voteShare.toFixed(1)}%
        </p>
      )}
    </article>
  );
});
