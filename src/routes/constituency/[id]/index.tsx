import { component$, useSignal } from "@builder.io/qwik";
import {
  routeLoader$,
  type DocumentHead,
  type StaticGenerateHandler,
} from "@builder.io/qwik-city";
import { DominanceTimeline, VoteSwingChart } from "@/components/charts";
import {
  CandidateCard,
  ElectionTypeBadge,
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
      <main class="page-shell section-pad">
        <a class="text-sm font-semibold" href="/search/">
          Back to search
        </a>
        <h1 class="title-lg mt-lg">Constituency not found</h1>
        <p class="lead">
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
      <section class="section-border-bottom">
        <div class="page-shell hero-grid">
          <div>
            <a class="text-sm font-semibold" href="/search/">
              Back to search
            </a>
            <p class="eyebrow-spaced">
              {constituency.district}, {constituency.region}
            </p>
            <h1 class="title-xl mt-sm">{constituency.name}</h1>
            <p class="lead">
              Current boundary-era constituency code{" "}
              <strong>{constituency.constituencyCode}</strong> with{" "}
              {constituency.wards.length} ward samples and{" "}
              {constituency.voterRegistration2025?.registeredVoters.toLocaleString()}{" "}
              registered voters in the 2025 MEC registration extract.
            </p>
          </div>

          <MapSummaryCard constituency={constituency} result={selectedResult} />
        </div>
      </section>

      <section class="page-shell detail-grid">
        <aside>
          <p class="eyebrow">Election year</p>
          <div class="stack-tight mt-md">
            {electionYears.map((year) => {
              const result = constituency.results.find(
                (entry) => entry.electionYear === year,
              );

              return (
                <button
                  key={year}
                  class={[
                    "year-button",
                    selectedYear.value === year ? "year-button-active" : "",
                  ]}
                  type="button"
                  onClick$={() => {
                    selectedYear.value = year;
                  }}
                >
                  <span class="font-semibold">{year}</span>
                  <span class="mt-xs text-sm">{result?.winner.party} won</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div class="detail-main">
          {boundaryMismatch && (
            <BoundaryWarning
              currentBoundary={constituency.boundaryVersion}
              selectedBoundary={selectedResult.boundaryVersion}
            />
          )}

          <section class="panel">
            <div class="row-between">
              <div>
                <p class="eyebrow">Parliamentary result</p>
                <h2 class="title-lg mt-sm">{selectedResult.electionYear}</h2>
              </div>
              <ElectionTypeBadge type={selectedResult.electionType} />
            </div>

            <p class="lead">{getVoteShareSummary(selectedResult)}</p>

            <div class="metric-grid card-grid mt-lg">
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

          <section class="panel">
            <div class="row-between">
              <div>
                <p class="eyebrow">Candidate results</p>
                <h2 class="title-md mt-sm">Vote share</h2>
              </div>
              <p class="text-sm muted">
                {selectedResult.candidates.length} candidates
              </p>
            </div>
            <div class="mt-md">
              <PartyLegend
                parties={selectedResult.candidates.map(
                  (candidate) => candidate.party,
                )}
              />
            </div>

            <div class="card-grid mt-lg">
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
    <div class="panel">
      <div class="row-between-center">
        <p class="eyebrow">Map preview</p>
        <p class="text-sm muted">
          {constituency.coordinates.lat.toFixed(3)},{" "}
          {constituency.coordinates.lng.toFixed(3)}
        </p>
      </div>
      <div
        class="map-preview"
        style={{
          background: `linear-gradient(135deg, ${winnerColor} 0 24%, transparent 24% 100%), radial-gradient(circle at 50% 50%, ${winnerColor} 0 15%, transparent 16% 100%)`,
        }}
      >
        <div class="map-label">
          <p class="font-semibold">{constituency.name}</p>
          <p class="mt-xs text-sm muted">
            {result.electionYear} winner: {result.winner.party}
          </p>
        </div>
      </div>
      <p class="mt-md text-sm muted">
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
  <aside class="panel">
    <p class="eyebrow">Boundary caution</p>
    <p class="mt-sm muted">
      You are viewing a {selectedBoundary} election result inside the current{" "}
      {currentBoundary} constituency profile. Malawi moved from 193 to 229
      constituencies after the 2022 boundary review, so historic comparisons
      need this context.
    </p>
  </aside>
));

export const MetricCard = component$<{ label: string; value: string }>(
  ({ label, value }) => (
    <div class="rule-top">
      <p class="metric-value">{value}</p>
      <p class="stat-label">{label}</p>
    </div>
  ),
);

export const LocalGovernmentPanel = component$<{ wards: WardResult[] }>(
  ({ wards }) => (
    <section class="panel">
      <p class="eyebrow">Local government sample</p>
      <div class="ward-grid mt-lg">
        {wards.map((ward) => (
          <article key={ward.wardId} class="rule-top">
            <h3 class="font-semibold">{ward.wardName}</h3>
            <p class="mt-xs text-sm muted">
              {ward.winner.name} won for {ward.winner.party} with{" "}
              {ward.winner.voteShare.toFixed(1)}%.
            </p>
            <div class="stack-tight mt-sm">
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
      <section class="panel">
        <p class="eyebrow">Sources</p>
        <div class="card-grid mt-md">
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
