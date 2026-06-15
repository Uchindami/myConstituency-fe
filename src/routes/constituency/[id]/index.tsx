import { component$, useSignal } from "@builder.io/qwik";
import {
  routeLoader$,
  type DocumentHead,
  type StaticGenerateHandler,
} from "@builder.io/qwik-city";
import { DominanceTimeline, VoteSwingChart } from "@/components/charts";
import {
  BoundaryChangeBanner,
  CandidateCard,
  ElectionTypeBadge,
  LocalGovernmentResults,
  PartyLegend,
  SourceBadge,
  TripartiteElectionGuard,
} from "@/components/civic";
import { ConstituencyMap } from "@/components/map";
import type {
  DataSource,
  ElectionResult,
  MockConstituency,
} from "@/data/mock/constituencies";
import { MOCK_CONSTITUENCIES } from "@/data/mock/constituencies";
import {
  getConstituencyById,
  getElectionYears,
  getLatestElection,
  getVoteShareSummary,
} from "@/lib/election-utils";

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

          <ConstituencyMap
            center={constituency.coordinates}
            constituencyId={constituency.id}
            constituencyName={constituency.name}
            selectedYear={selectedResult.electionYear}
            wards={constituency.wards}
            winnerParty={selectedResult.winner.party}
          />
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
                  aria-pressed={selectedYear.value === year}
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

        <div class="grid gap-6" aria-live="polite">
          {boundaryMismatch && (
            <BoundaryChangeBanner
              currentBoundary={constituency.boundaryVersion}
              selectedBoundary={selectedResult.boundaryVersion}
              currentSetCode={constituency.boundarySetCode}
              selectedSetCode={selectedResult.boundarySetCode}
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

          <DominanceTimeline results={constituency.results} />

          <VoteSwingChart results={constituency.results} />

          {selectedResult.localGovernment ? (
            <LocalGovernmentResults
              electionYear={selectedResult.electionYear}
              wards={selectedResult.localGovernment.wards}
            />
          ) : (
            <TripartiteElectionGuard
              electionType={selectedResult.electionType}
              electionYear={selectedResult.electionYear}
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
        {uniqueSources.length === 0 && (
          <p class="mt-4 text-sm leading-6 text-[var(--color-muted)]">
            No source records are attached to this sample yet.
          </p>
        )}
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
