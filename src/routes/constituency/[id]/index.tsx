import { component$, useSignal } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { DominanceTimeline, VoteSwingChart } from "@/components/charts";
import {
  BoundaryChangeBanner,
  CandidateCard,
  ElectionTypeBadge,
  PartyLegend,
  SourceBadge,
} from "@/components/civic";
import { ConstituencyMap } from "@/components/map";
import { loadConstituencyProfile } from "@/lib/civic-api.server";
import type {
  ConstituencyProfile,
  DataSource,
  ElectionResult,
} from "@/lib/civic-types";
import { getVoteShareSummary } from "@/lib/election-utils";
import {
  BackendUnavailableError,
  resolveGraphqlUrl,
} from "@/lib/graphql.server";

type ConstituencyDetailState =
  | { status: "ready"; constituency: ConstituencyProfile }
  | { status: "not-found" }
  | {
      status: "unavailable";
      code: string;
      requestId?: string;
    };

export const useConstituencyDetail = routeLoader$(
  async ({ env, params }): Promise<ConstituencyDetailState> => {
    const endpoint = resolveGraphqlUrl((name) => env.get(name));

    try {
      const constituency = await loadConstituencyProfile(endpoint, params.id);

      return constituency
        ? { status: "ready", constituency }
        : { status: "not-found" };
    } catch (error) {
      console.error("Failed to load constituency profile", error);

      return {
        status: "unavailable",
        code:
          error instanceof BackendUnavailableError
            ? error.code
            : "BACKEND_UNAVAILABLE",
        requestId:
          error instanceof BackendUnavailableError
            ? error.requestId
            : undefined,
      };
    }
  },
);

export default component$(() => {
  const detail = useConstituencyDetail();

  if (detail.value.status === "unavailable") {
    return (
      <DetailState
        title="Constituency data unavailable"
        message="The civic-data service could not load this constituency. No mock records have been substituted."
        code={detail.value.code}
        requestId={detail.value.requestId}
      />
    );
  }

  if (detail.value.status === "not-found") {
    return (
      <DetailState
        title="Constituency not found"
        message="No current constituency with this slug exists in the active MW-PARL-229 boundary set."
      />
    );
  }

  const constituency = detail.value.constituency;
  const latestElection = constituency.parliamentaryResults.at(-1);
  const selectedYear = useSignal(latestElection?.electionYear ?? 0);
  const selectedResult =
    constituency.parliamentaryResults.find(
      (result) => result.electionYear === selectedYear.value,
    ) ?? latestElection;
  const boundaryMismatch = selectedResult?.boundaryVersion === "pre-2022";
  const turnout = getTurnout(selectedResult);

  return (
    <main>
      <section class="border-b editorial-rule">
        <div class="page-shell grid gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-14">
          <div>
            <a class="text-sm font-semibold" href="/search/">
              Back to search
            </a>
            <p class="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              {constituency.districtName
                ? `${constituency.districtName}, ${constituency.region} Region`
                : `${constituency.region} Region`}
            </p>
            <h1 class="mt-3 font-[var(--font-heading)] text-5xl leading-tight md:text-6xl">
              {constituency.name}
            </h1>
            <p class="mt-5 max-w-3xl text-lg leading-8 text-[var(--color-muted)]">
              Current constituency code{" "}
              <strong class="text-[var(--color-ink)]">
                {constituency.code ?? "not published"}
              </strong>{" "}
              in {constituency.boundarySet.code}, with{" "}
              {constituency.wards.length} wards and{" "}
              {constituency.registrationCentres.length} registration centres.
            </p>
            <div class="mt-6 grid gap-4 sm:grid-cols-3">
              <MetricCard
                label="registered voters"
                value={formatOptionalNumber(
                  constituency.latestVoterRegistration?.registeredVoters,
                )}
              />
              <MetricCard
                label="registration year"
                value={
                  constituency.latestVoterRegistration?.year.toString() ?? "n/a"
                }
              />
              <MetricCard
                label="boundary area"
                value={
                  constituency.currentBoundary?.areaKm2 != null
                    ? `${constituency.currentBoundary.areaKm2.toFixed(1)} km2`
                    : "n/a"
                }
              />
            </div>
          </div>

          <ConstituencyMap
            constituencyId={constituency.id}
            constituencyName={constituency.name}
            geometry={constituency.currentBoundary?.geometry}
            centroid={constituency.currentBoundary?.centroid}
            selectedYear={selectedResult?.electionYear}
            wards={constituency.wards.map((ward) => ward.name)}
            winnerParty={selectedResult?.winner.party}
            registrationCentres={constituency.registrationCentres}
          />
        </div>
      </section>

      <section class="page-shell grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
        <aside>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Parliamentary election
          </p>
          {constituency.parliamentaryResults.length > 0 ? (
            <div class="mt-4 grid gap-2">
              {[...constituency.parliamentaryResults]
                .reverse()
                .map((result) => (
                  <button
                    key={result.contestId}
                    aria-pressed={selectedYear.value === result.electionYear}
                    class={[
                      "border px-4 py-3 text-left transition-colors",
                      selectedYear.value === result.electionYear
                        ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                        : "editorial-rule bg-[var(--color-panel)] hover:border-[var(--color-ink)]",
                    ]}
                    type="button"
                    onClick$={() => {
                      selectedYear.value = result.electionYear;
                    }}
                  >
                    <span class="block text-lg font-semibold">
                      {result.electionYear}
                    </span>
                    <span class="mt-1 block text-sm opacity-80">
                      {result.winner.party} won
                    </span>
                  </button>
                ))}
            </div>
          ) : (
            <p class="mt-4 text-sm leading-6 text-[var(--color-muted)]">
              No parliamentary contests are attached to this constituency slug
              in the backend.
            </p>
          )}
        </aside>

        <div class="grid gap-6" aria-live="polite">
          {boundaryMismatch && selectedResult && (
            <BoundaryChangeBanner
              currentBoundary="2022"
              selectedBoundary={selectedResult.boundaryVersion}
              currentSetCode={constituency.boundarySet.code}
              selectedSetCode={selectedResult.boundarySetCode}
            />
          )}

          {selectedResult ? (
            <ElectionResultPanel result={selectedResult} turnout={turnout} />
          ) : (
            <AvailabilityPanel
              eyebrow="Parliamentary results"
              title="No constituency contest available"
              message="The backend returned this current constituency profile, but no parliamentary candidate results are attached to its current or matching historic slug."
            />
          )}

          <DominanceTimeline results={constituency.parliamentaryResults} />
          <VoteSwingChart results={constituency.parliamentaryResults} />

          <AvailabilityPanel
            eyebrow="Presidential results"
            title="No constituency-level presidential result"
            message="The backend currently stores presidential results at their source reporting level. National presidential totals are not silently attributed to this constituency."
          />
          <AvailabilityPanel
            eyebrow="Local government results"
            title="Ward contests not available"
            message="Real current wards are listed below, but no source-backed councillor contests are exposed for these active ward records yet."
          />

          <WardDirectory constituency={constituency} />
          <RegistrationCentreDirectory constituency={constituency} />

          <SourcePanel
            sources={[
              ...(selectedResult?.sources ?? []),
              ...constituency.sources,
              ...(constituency.currentBoundary?.sourceLabel
                ? [
                    {
                      name: constituency.currentBoundary.sourceLabel,
                      documentName: "Current constituency boundary",
                      confidence: "Official",
                    },
                  ]
                : []),
            ]}
          />
        </div>
      </section>
    </main>
  );
});

export const ElectionResultPanel = component$<{
  result: ElectionResult;
  turnout?: number;
}>(({ result, turnout }) => (
  <>
    <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Parliamentary result
          </p>
          <h2 class="mt-2 font-[var(--font-heading)] text-4xl">
            {result.electionYear}
          </h2>
          <p class="mt-1 text-sm text-[var(--color-muted)]">
            {result.electionName} · {result.boundarySetCode}
          </p>
        </div>
        <ElectionTypeBadge type={result.electionType} />
      </div>

      <p class="mt-5 max-w-2xl text-lg leading-8">
        {getVoteShareSummary(result)}
      </p>
      <div class="mt-6 grid gap-4 md:grid-cols-3">
        <MetricCard
          label="valid votes"
          value={formatOptionalNumber(result.totalValidVotes)}
        />
        <MetricCard
          label="rejected votes"
          value={formatOptionalNumber(result.spoiltVotes)}
        />
        <MetricCard
          label="turnout"
          value={turnout != null ? `${turnout.toFixed(1)}%` : "n/a"}
        />
      </div>
    </section>

    <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Candidate results
          </p>
          <h2 class="mt-2 font-[var(--font-heading)] text-3xl">Vote share</h2>
        </div>
        <p class="text-sm text-[var(--color-muted)]">
          {result.candidates.length} candidates
        </p>
      </div>
      <div class="mt-4">
        <PartyLegend
          parties={result.candidates.map((candidate) => candidate.party)}
        />
      </div>
      <div class="mt-5 grid gap-3">
        {result.candidates.map((candidate) => (
          <CandidateCard key={candidate.candidateId} candidate={candidate} />
        ))}
      </div>
    </section>
  </>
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

export const AvailabilityPanel = component$<{
  eyebrow: string;
  title: string;
  message: string;
}>(({ eyebrow, title, message }) => (
  <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
    <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
      {eyebrow}
    </p>
    <h2 class="mt-2 font-[var(--font-heading)] text-3xl">{title}</h2>
    <p class="mt-3 max-w-3xl leading-7 text-[var(--color-muted)]">{message}</p>
  </section>
));

export const WardDirectory = component$<{
  constituency: ConstituencyProfile;
}>(({ constituency }) => (
  <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
    <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
      Current wards
    </p>
    <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
      {constituency.wards.length} ward records
    </h2>
    {constituency.wards.length ? (
      <ul class="mt-5 grid gap-3 sm:grid-cols-2">
        {constituency.wards.map((ward) => (
          <li key={ward.id} class="border-t editorial-rule pt-3">
            <p class="font-semibold">{ward.name}</p>
            <p class="mt-1 text-sm text-[var(--color-muted)]">
              {ward.code ?? "No code"} · {ward.type}
            </p>
          </li>
        ))}
      </ul>
    ) : (
      <p class="mt-4 text-[var(--color-muted)]">
        No ward records are linked to this constituency.
      </p>
    )}
  </section>
));

export const RegistrationCentreDirectory = component$<{
  constituency: ConstituencyProfile;
}>(({ constituency }) => (
  <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
    <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
      Registration centres
    </p>
    <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
      {constituency.registrationCentres.length} imported records
    </h2>
    {constituency.registrationCentres.length ? (
      <ul class="mt-5 grid gap-3 sm:grid-cols-2">
        {constituency.registrationCentres.map((centre) => (
          <li key={centre.id} class="border-t editorial-rule pt-3">
            <p class="font-semibold">{centre.name}</p>
            <p class="mt-1 text-sm text-[var(--color-muted)]">
              {centre.wardName ? `${centre.wardName} Ward · ` : ""}
              {centre.latitude.toFixed(5)}, {centre.longitude.toFixed(5)}
            </p>
            <p class="mt-1 text-xs text-[var(--color-muted)]">
              {centre.sourceLabel}
            </p>
          </li>
        ))}
      </ul>
    ) : (
      <p class="mt-4 text-[var(--color-muted)]">
        No registration-centre records are linked to this constituency.
      </p>
    )}
  </section>
));

export const SourcePanel = component$<{ sources: DataSource[] }>(
  ({ sources }) => {
    const uniqueSources = sources.filter(
      (source, index, list) =>
        list.findIndex(
          (entry) =>
            entry.documentName === source.documentName &&
            entry.url === source.url &&
            entry.name === source.name,
        ) === index,
    );

    return (
      <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
        <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
          Sources
        </p>
        {uniqueSources.length === 0 && (
          <p class="mt-4 text-sm leading-6 text-[var(--color-muted)]">
            No source records are attached to this backend profile yet.
          </p>
        )}
        <div class="mt-4 grid gap-3">
          {uniqueSources.map((source) => (
            <SourceBadge
              key={`${source.documentName}-${source.url}-${source.name}`}
              source={source}
            />
          ))}
        </div>
      </section>
    );
  },
);

export const DetailState = component$<{
  title: string;
  message: string;
  code?: string;
  requestId?: string;
}>(({ title, message, code, requestId }) => (
  <main class="page-shell py-16">
    <a class="text-sm font-semibold" href="/search/">
      Back to search
    </a>
    <h1 class="mt-6 font-[var(--font-heading)] text-4xl">{title}</h1>
    <p class="mt-4 max-w-2xl text-[var(--color-muted)]">{message}</p>
    {(code || requestId) && (
      <p class="mt-4 text-sm text-[var(--color-muted)]">
        {code ? `Error code: ${code}. ` : ""}
        {requestId ? `Request ID: ${requestId}.` : ""}
      </p>
    )}
  </main>
));

function getTurnout(result?: ElectionResult): number | undefined {
  if (!result) return undefined;
  if (result.turnoutPercentage != null) return result.turnoutPercentage;

  if (result.registeredVoters && result.totalValidVotes != null) {
    return (result.totalValidVotes / result.registeredVoters) * 100;
  }

  return undefined;
}

function formatOptionalNumber(value?: number): string {
  return typeof value === "number" ? value.toLocaleString() : "n/a";
}

export const head: DocumentHead = {
  title: "Constituency Detail | myConstituency",
  meta: [
    {
      name: "description",
      content:
        "Explore a source-backed Malawi constituency profile from the civic-data GraphQL service.",
    },
  ],
};
