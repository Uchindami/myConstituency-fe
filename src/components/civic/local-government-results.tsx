import { component$ } from "@builder.io/qwik";
import type { WardResult } from "@/data/mock/constituencies";
import { CandidateCard } from "./candidate-card";
import { PartyBar } from "./party-bar";

export const LocalGovernmentResults = component$<{
  wards: WardResult[];
  electionYear: number;
}>(({ wards, electionYear }) => (
  <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
          Local government results
        </p>
        <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
          Ward-level sample
        </h2>
      </div>
      <p class="text-sm text-[var(--color-muted)]">
        {wards.length} wards linked to {electionYear}
      </p>
    </div>

    <p class="mt-4 max-w-2xl leading-7 text-[var(--color-muted)]">
      These ward results come from local-government records attached to the
      tripartite election extract. Mini-bars show each ward's candidate vote
      share before the candidate list.
    </p>

    {wards.length === 0 && (
      <p class="mt-5 border-t editorial-rule pt-4 text-sm leading-6 text-[var(--color-muted)]">
        No ward-level local-government results are attached to this election
        sample yet.
      </p>
    )}

    {wards.length > 0 && (
      <div class="mt-5 grid gap-5 md:grid-cols-2">
        {wards.map((ward) => (
          <article key={ward.wardId} class="border-t editorial-rule pt-4">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="font-semibold">{ward.wardName}</h3>
              <p class="text-sm font-semibold text-[var(--color-muted)]">
                Ward {ward.wardId}
              </p>
            </div>
            <p class="mt-1 text-sm text-[var(--color-muted)]">
              {ward.winner.name} won for {ward.winner.party} with{" "}
              {ward.winner.voteShare.toFixed(1)}%.
            </p>

            <div class="mt-3">
              <PartyBar
                label={`${ward.wardName} ward candidate vote shares`}
                segments={ward.candidates.map((candidate) => ({
                  label: candidate.name,
                  party: candidate.party,
                  percentage: candidate.voteShare,
                }))}
                heightClass="h-2.5"
              />
            </div>

            <div class="mt-3 grid gap-2">
              {ward.candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.candidateId}
                  candidate={candidate}
                  compact
                />
              ))}
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
));
