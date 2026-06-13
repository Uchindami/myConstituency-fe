import { component$, useSignal } from "@builder.io/qwik";
import {
  routeLoader$,
  type DocumentHead,
  type StaticGenerateHandler,
} from "@builder.io/qwik-city";
import {
  CandidateCard,
  ElectionTypeBadge,
  PartyBar,
  PartyLegend,
  SourceBadge,
} from "@/components/civic";
import type {
  DataSource,
  ElectionResult,
  MockConstituency,
  WardResult,
} from "@/data/mock/constituencies";
import { MOCK_CONSTITUENCIES } from "@/data/mock/constituencies";
import {
  getConstituencyById,
  getElectionYears,
  getLatestElection,
  getVoteShareSummary,
} from "@/lib/election-utils";
import { getPartyColor } from "@/lib/party-colors";

type ConstituencyDetail = {
  constituency: MockConstituency;
  electionYears: number[];
  latestElection: ElectionResult;
};

export const useConstituencyDetail = routeLoader$(
  ({ params }): ConstituencyDetail | null => {
    const constituency = getConstituencyById(params.id, MOCK_CONSTITUENCIES);

    if (!constituency) return null;

    const latestElection = getLatestElection(constituency);

    if (!latestElection) return null;

    return {
      constituency,
      electionYears: getElectionYears(constituency).sort(
        (left, right) => right - left,
      ),
      latestElection,
    };
  },
);

export const onStaticGenerate: StaticGenerateHandler = () => ({
  params: MOCK_CONSTITUENCIES.map((constituency) => ({
    id: constituency.id,
  })),
});

export default component$(() => {
  const detail = useConstituencyDetail();

  if (!detail.value) {
    return (
      <main class="page-shell py-16">
        <a class="text-sm font-semibold" href="/search/">
          Back to search
        </a>
        <h1 class="mt-6 font-[var(--font-heading)] text-4xl">
          Constituency not found
        </h1>
        <p class="mt-4 max-w-2xl text-[var(--color-muted)]">
          This sample is not available yet. Use the browse page to open one of
          the source-backed constituencies in the MVP dataset.
        </p>
      </main>
    );
  }

  const { constituency, electionYears, latestElection } = detail.value;
  const selectedYear = useSignal(latestElection.electionYear);
  const selectedResult =
    constituency.results.find(
      (result) => result.electionYear === selectedYear.value,
    ) ?? latestElection;
  const boundaryMismatch =
    selectedResult.boundaryVersion !== constituency.boundaryVersion;
  const turnout = selectedResult.registeredVoters
    ? (selectedResult.totalValidVotes ?? 0) / selectedResult.registeredVoters
    : undefined;

  return (
    <main>
      <section class="border-b editorial-rule">
        <div class="page-shell grid gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-14">
          <div>
            <a class="text-sm font-semibold" href="/search/">
              Back to search
            </a>
            <p class="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              {constituency.district}, {constituency.region}
            </p>
            <h1 class="mt-3 font-[var(--font-heading)] text-5xl leading-tight md:text-6xl">
              {constituency.name}
            </h1>
            <p class="mt-5 max-w-3xl text-lg leading-8 text-[var(--color-muted)]">
              Current boundary-era constituency code{" "}
              <strong class="text-[var(--color-ink)]">
                {constituency.constituencyCode}
              </strong>{" "}
              with {constituency.wards.length} ward samples and{" "}
              {constituency.voterRegistration2025?.registeredVoters.toLocaleString()}{" "}
              registered voters in the 2025 MEC registration extract.
            </p>
          </div>

          <MapSummaryCard constituency={constituency} result={selectedResult} />
        </div>
      </section>

      <section class="page-shell grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
        <aside>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Election year
          </p>
          <div class="mt-4 grid gap-2">
            {electionYears.map((year) => {
              const result = constituency.results.find(
                (entry) => entry.electionYear === year,
              );

              return (
                <button
                  key={year}
                  class={[
                    "border px-4 py-3 text-left transition-colors",
                    selectedYear.value === year
                      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                      : "editorial-rule bg-[var(--color-panel)] hover:border-[var(--color-ink)]",
                  ]}
                  type="button"
                  onClick$={() => {
                    selectedYear.value = year;
                  }}
                >
                  <span class="block text-lg font-semibold">{year}</span>
                  <span class="mt-1 block text-sm opacity-80">
                    {result?.winner.party} won
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div class="grid gap-6">
          {boundaryMismatch && (
            <BoundaryWarning
              currentBoundary={constituency.boundaryVersion}
              selectedBoundary={selectedResult.boundaryVersion}
            />
          )}

          <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                  Parliamentary result
                </p>
                <h2 class="mt-2 font-[var(--font-heading)] text-4xl">
                  {selectedResult.electionYear}
                </h2>
              </div>
              <ElectionTypeBadge type={selectedResult.electionType} />
            </div>

            <p class="mt-5 max-w-2xl text-lg leading-8">
              {getVoteShareSummary(selectedResult)}
            </p>

            <div class="mt-6 grid gap-4 md:grid-cols-3">
              <MetricCard
                label="valid votes"
                value={formatOptionalNumber(selectedResult.totalValidVotes)}
              />
              <MetricCard
                label="spoilt votes"
                value={formatOptionalNumber(selectedResult.spoiltVotes)}
              />
              <MetricCard
                label="turnout"
                value={turnout ? `${(turnout * 100).toFixed(1)}%` : "n/a"}
              />
            </div>
          </section>

          <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
            <div class="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                  Candidate results
                </p>
                <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
                  Vote share
                </h2>
              </div>
              <p class="text-sm text-[var(--color-muted)]">
                {selectedResult.candidates.length} candidates
              </p>
            </div>
            <div class="mt-4">
              <PartyLegend
                parties={selectedResult.candidates.map(
                  (candidate) => candidate.party,
                )}
              />
            </div>

            <div class="mt-5 grid gap-3">
              {selectedResult.candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.candidateId}
                  candidate={candidate}
                />
              ))}
            </div>
          </section>

          <HistoryPanel constituency={constituency} />

          {selectedResult.localGovernment && (
            <LocalGovernmentPanel
              wards={selectedResult.localGovernment.wards}
            />
          )}

          <SourcePanel
            sources={[
              ...(selectedResult.sources ?? []),
              ...(constituency.voterRegistration2025?.sources ?? []),
              ...(constituency.sources ?? []),
            ]}
          />
        </div>
      </section>
    </main>
  );
});

export const MapSummaryCard = component$<{
  constituency: MockConstituency;
  result: ElectionResult;
}>(({ constituency, result }) => {
  const winnerColor = getPartyColor(result.winner.party);

  return (
    <div class="border editorial-rule bg-[var(--color-panel)] p-5">
      <div class="flex items-center justify-between gap-4">
        <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
          Map preview
        </p>
        <p class="text-sm text-[var(--color-muted)]">
          {constituency.coordinates.lat.toFixed(3)},{" "}
          {constituency.coordinates.lng.toFixed(3)}
        </p>
      </div>
      <div
        class="mt-5 grid aspect-[4/3] place-items-center border editorial-rule"
        style={{
          background: `linear-gradient(135deg, ${winnerColor} 0 24%, transparent 24% 100%), radial-gradient(circle at 50% 50%, ${winnerColor} 0 15%, transparent 16% 100%)`,
        }}
      >
        <div class="border border-[var(--color-ink)] bg-[var(--color-paper)] px-5 py-4 text-center">
          <p class="font-semibold">{constituency.name}</p>
          <p class="mt-1 text-sm text-[var(--color-muted)]">
            {result.electionYear} winner: {result.winner.party}
          </p>
        </div>
      </div>
      <p class="mt-4 text-sm leading-6 text-[var(--color-muted)]">
        Static layout placeholder for the Phase 7 MapLibre layer. Winner color
        already follows the party registry.
      </p>
    </div>
  );
});

export const BoundaryWarning = component$<{
  currentBoundary: string;
  selectedBoundary: string;
}>(({ currentBoundary, selectedBoundary }) => (
  <aside class="border border-[var(--color-ink)] bg-[var(--color-paper)] p-5">
    <p class="text-sm font-semibold uppercase tracking-[0.16em]">
      Boundary caution
    </p>
    <p class="mt-2 leading-7 text-[var(--color-muted)]">
      You are viewing a {selectedBoundary} election result inside the current{" "}
      {currentBoundary} constituency profile. Malawi moved from 193 to 229
      constituencies after the 2022 boundary review, so historic comparisons
      need this context.
    </p>
  </aside>
));

export const MetricCard = component$<{ label: string; value: string }>(
  ({ label, value }) => (
    <div class="border-t editorial-rule pt-3">
      <p class="text-2xl font-semibold">{value}</p>
      <p class="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--color-muted)]">
        {label}
      </p>
    </div>
  ),
);

export const HistoryPanel = component$<{
  constituency: MockConstituency;
}>(({ constituency }) => (
  <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
    <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
      Dominance history
    </p>
    <div class="mt-5 grid gap-3">
      {constituency.results.map((result) => (
        <div
          key={result.electionYear}
          class="grid gap-3 border-t editorial-rule pt-3 md:grid-cols-[90px_1fr_90px] md:items-center"
        >
          <p class="font-semibold">{result.electionYear}</p>
          <PartyBar
            label={`${result.electionYear} winner vote share`}
            segments={[
              {
                label: result.winner.name,
                party: result.winner.party,
                percentage: result.winner.voteShare,
              },
            ]}
          />
          <p class="text-sm font-semibold md:text-right">
            {result.winner.party} {result.winner.voteShare.toFixed(1)}%
          </p>
        </div>
      ))}
    </div>
  </section>
));

export const LocalGovernmentPanel = component$<{ wards: WardResult[] }>(
  ({ wards }) => (
    <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
        Local government sample
      </p>
      <div class="mt-5 grid gap-4 md:grid-cols-2">
        {wards.map((ward) => (
          <article key={ward.wardId} class="border-t editorial-rule pt-3">
            <h3 class="font-semibold">{ward.wardName}</h3>
            <p class="mt-1 text-sm text-[var(--color-muted)]">
              {ward.winner.name} won for {ward.winner.party} with{" "}
              {ward.winner.voteShare.toFixed(1)}%.
            </p>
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
    </section>
  ),
);

export const SourcePanel = component$<{ sources: DataSource[] }>(
  ({ sources }) => {
    const uniqueSources = sources.filter(
      (source, index, list) =>
        list.findIndex(
          (entry) =>
            entry.documentName === source.documentName &&
            entry.urlOrPath === source.urlOrPath &&
            entry.pageNumber === source.pageNumber,
        ) === index,
    );

    return (
      <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
        <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
          Sources
        </p>
        <div class="mt-4 grid gap-3">
          {uniqueSources.map((source) => (
            <SourceBadge
              key={`${source.documentName}-${source.urlOrPath}-${source.pageNumber}`}
              source={source}
            />
          ))}
        </div>
      </section>
    );
  },
);

function formatOptionalNumber(value?: number): string {
  return typeof value === "number" ? value.toLocaleString() : "n/a";
}

export const head: DocumentHead = {
  title: "Constituency Detail | myConstituency",
  meta: [
    {
      name: "description",
      content:
        "Explore a source-backed Malawi constituency detail page with election history and boundary context.",
    },
  ],
};
