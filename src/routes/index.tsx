import { component$ } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { loadLandingData, type RecentElection } from "@/lib/civic-api.server";
import type { ConstituencySummary } from "@/lib/constituency-summaries";
import { resolveGraphqlUrl } from "@/lib/graphql.server";
import { ProvisionalResults } from "@/components/civic";
import type { ProvisionalElectionRecord } from "@/lib/civic-types";

export const useLandingData = routeLoader$(async ({ env }) => {
  const endpoint = resolveGraphqlUrl((name) => env.get(name));

  try {
    const { constituencies, recentElections, provisionalPreview, totalCount } =
      await loadLandingData(endpoint);

    return {
      available: true as const,
      constituencies,
      recentElections,
      provisionalPreview,
      totalCount,
      error: null,
    };
  } catch (error) {
    console.error("Failed to load landing civic data", error);
    return {
      available: false as const,
      constituencies: [] as ConstituencySummary[],
      recentElections: [] as RecentElection[],
      provisionalPreview: [] as ProvisionalElectionRecord[],
      totalCount: 0,
      error: "Civic data is temporarily unavailable. Please try again shortly.",
    };
  }
});

export default component$(() => {
  const landingData = useLandingData();
  return (
    <main>
      <section class="border-b editorial-rule">
        <div class="page-shell grid gap-10 py-12 lg:grid-cols-[1.2fr_0.8fr] lg:py-16">
          <div>
            <p class="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
              Malawi civic data platform
            </p>
            <h1 class="max-w-3xl font-[var(--font-heading)] text-5xl leading-tight md:text-6xl">
              Know Your Constituency
            </h1>
            <p class="mt-5 max-w-2xl text-lg leading-8 text-[var(--color-muted)]">
              Explore Malawi&apos;s parliamentary representation, election
              history, voter registration, and current boundary geography.
            </p>
            <div class="mt-8 flex flex-wrap gap-3 text-sm">
              <a
                class="border border-[var(--color-ink)] bg-[var(--color-ink)] px-4 py-3 font-semibold text-[var(--color-paper)]"
                href="#find"
              >
                Find a constituency
              </a>
              <a
                class="border editorial-rule px-4 py-3 font-semibold"
                href="/search/"
              >
                Browse constituencies
              </a>
            </div>
          </div>

          <div class="border-l editorial-rule pl-6">
            <p class="text-sm uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Current boundary dataset
            </p>
            <div class="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
              <StatValue
                label="loaded constituencies"
                value={landingData.value.totalCount.toString()}
              />
              <StatValue label="boundary seats" value="229" />
              <StatValue label="boundary set" value="2022" />
              <StatValue label="data source" value="MEC" />
            </div>
          </div>
        </div>
      </section>

      <section class="page-shell py-12">
        <ProvisionalResults
          compact
          records={landingData.value.provisionalPreview}
          title="2025 election draft preview"
        />
      </section>

      {!landingData.value.available && (
        <section class="page-shell py-6" aria-live="polite">
          <p class="border border-red-700 bg-red-50 p-4 text-red-900">
            {landingData.value.error}
          </p>
        </section>
      )}

      <section
        id="find"
        class="page-shell grid gap-8 py-12 lg:grid-cols-[1fr_1fr]"
      >
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Search
          </p>
          <form
            action="/search/"
            class="mt-4 grid gap-3 md:grid-cols-[1fr_auto]"
            method="get"
          >
            <label for="constituency-search">
              <span class="sr-only">
                Search by constituency, region, or code
              </span>
              <input
                id="constituency-search"
                class="w-full border border-[var(--color-rule)] bg-[var(--color-panel)] px-4 py-4 text-lg outline-none focus:border-[var(--color-ink)]"
                name="q"
                placeholder="Search by constituency, region, or code"
                type="search"
              />
            </label>
            <button
              class="border border-[var(--color-ink)] bg-[var(--color-ink)] px-5 py-4 font-semibold text-[var(--color-paper)]"
              type="submit"
            >
              Search
            </button>
          </form>
          <div class="mt-4 grid gap-3">
            {landingData.value.constituencies.map((constituency) => (
              <ConstituencySearchCard
                key={constituency.id}
                constituency={constituency}
              />
            ))}
            {landingData.value.available &&
              landingData.value.constituencies.length === 0 && (
                <p class="border editorial-rule px-4 py-5 text-[var(--color-muted)]">
                  No current constituency matches that search.
                </p>
              )}
          </div>
        </div>

        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Browse
          </p>
          <div class="mt-4 border editorial-rule bg-[var(--color-panel)] p-5">
            <p class="text-lg font-semibold">All current constituencies</p>
            <p class="mt-2 text-sm leading-6 text-[var(--color-muted)]">
              Browse the active 229-seat boundary set loaded from the civic-data
              backend. Constituency detail pages add results, sources, wards,
              and map geometry as those records are available.
            </p>
            <a
              class="mt-5 inline-block border border-[var(--color-ink)] px-4 py-3 font-semibold"
              href="/search/"
            >
              Open constituency directory
            </a>
          </div>
        </div>
      </section>

      <section class="border-y editorial-rule">
        <div class="page-shell py-12">
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Available elections
          </p>
          <div class="mt-5 grid gap-4 lg:grid-cols-3">
            {landingData.value.recentElections.map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
            {landingData.value.available &&
              landingData.value.recentElections.length === 0 && (
                <p class="border editorial-rule bg-[var(--color-panel)] p-5 text-[var(--color-muted)] lg:col-span-3">
                  Election records have not been published by the backend yet.
                </p>
              )}
          </div>
        </div>
      </section>

      <section class="page-shell grid gap-8 py-12 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            How it works
          </p>
          <h2 class="mt-3 font-[var(--font-heading)] text-3xl">
            Built around boundaries, votes, and sources.
          </h2>
        </div>
        <div class="grid gap-4 md:grid-cols-3">
          <StepCard
            label="1"
            title="Choose a place"
            text="Search the current constituency directory."
          />
          <StepCard
            label="2"
            title="Compare history"
            text="Review results in their correct boundary era."
          />
          <StepCard
            label="3"
            title="Check provenance"
            text="Follow the sources attached to civic records."
          />
        </div>
      </section>
    </main>
  );
});

export const StatValue = component$<{ label: string; value: string }>(
  ({ label, value }) => (
    <div class="border-t editorial-rule pt-3">
      <p class="text-3xl font-semibold">{value}</p>
      <p class="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--color-muted)]">
        {label}
      </p>
    </div>
  ),
);

export const ConstituencySearchCard = component$<{
  constituency: ConstituencySummary;
}>(({ constituency }) => (
  <a
    class="block border editorial-rule bg-[var(--color-panel)] p-4 transition-colors hover:border-[var(--color-ink)]"
    href={`/constituency/${constituency.slug}/`}
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="font-semibold">{constituency.name}</p>
        <p class="mt-1 text-sm text-[var(--color-muted)]">
          {constituency.region} Region
        </p>
      </div>
      <span class="text-sm font-semibold">
        {constituency.code ?? constituency.boundarySetCode}
      </span>
    </div>
  </a>
));

export const ElectionCard = component$<{ election: RecentElection }>(
  ({ election }) => (
    <article class="border editorial-rule bg-[var(--color-panel)] p-5">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="font-[var(--font-heading)] text-3xl">{election.year}</h2>
        <p class="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          {election.type}
        </p>
      </div>
      <p class="mt-5 font-semibold">{election.name}</p>
      <p class="mt-2 text-sm text-[var(--color-muted)]">
        Boundary set {election.boundarySetCode}
      </p>
      {election.resultStatus === "PROVISIONAL" && (
        <p class="mt-3 text-xs font-semibold uppercase text-amber-800">
          Provisional result data available
        </p>
      )}
    </article>
  ),
);

export const StepCard = component$<{
  label: string;
  title: string;
  text: string;
}>(({ label, title, text }) => (
  <article class="border-t editorial-rule pt-4">
    <p class="text-sm font-semibold text-[var(--color-muted)]">{label}</p>
    <h3 class="mt-3 text-lg font-semibold">{title}</h3>
    <p class="mt-2 text-sm leading-6 text-[var(--color-muted)]">{text}</p>
  </article>
));

export const head: DocumentHead = {
  title: "Know Your Constituency | myConstituency",
  meta: [
    {
      name: "description",
      content:
        "Search Malawi constituencies and explore source-backed civic data.",
    },
  ],
};
