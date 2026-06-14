import { $, component$, useSignal } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { MOCK_CONSTITUENCIES } from "@/data/mock/constituencies";
import { getPartyColor } from "@/lib/party-colors";

type ConstituencySummary = {
  id: string;
  name: string;
  district: string;
  region: string;
  wardCount: number;
  latestYear?: number;
  latestWinner?: string;
  latestParty?: string;
  latestShare?: number;
  registeredVoters2025?: number;
  boundaryVersion: string;
};

type RecentElection = {
  year: number;
  type: string;
  note: string;
  segments: {
    party: string;
    percentage: number;
  }[];
};

export const useLandingData = routeLoader$(() => {
  const constituencies: ConstituencySummary[] = MOCK_CONSTITUENCIES.map(
    (constituency) => {
      const latestResult = [...constituency.results].sort(
        (left, right) => right.electionYear - left.electionYear,
      )[0];

      return {
        id: constituency.id,
        name: constituency.name,
        district: constituency.district,
        region: constituency.region,
        wardCount: constituency.wards.length,
        latestYear: latestResult?.electionYear,
        latestWinner: latestResult?.winner.name,
        latestParty: latestResult?.winner.party,
        latestShare: latestResult?.winner.voteShare,
        registeredVoters2025:
          constituency.voterRegistration2025?.registeredVoters,
        boundaryVersion: constituency.boundaryVersion,
      };
    },
  );

  const recentElections: RecentElection[] = [
    {
      year: 2019,
      type: "Tripartite",
      note: "Latest complete parliamentary sample in the local civic-data extract.",
      segments: constituencies
        .map((constituency) => ({
          party: constituency.latestParty ?? "IND",
          percentage: constituency.latestShare ?? 0,
        }))
        .filter((segment) => segment.percentage > 0),
    },
    {
      year: 2020,
      type: "Fresh Presidential",
      note: "Presidential rerun data is available in the source repo for later route integration.",
      segments: [
        { party: "MCP", percentage: 58.6 },
        { party: "DPP", percentage: 39.4 },
        { party: "IND", percentage: 2 },
      ],
    },
    {
      year: 2025,
      type: "Tripartite",
      note: "Current boundary-era sample uses MEC voter registration by constituency.",
      segments: constituencies.map((constituency) => ({
        party: "IND",
        percentage:
          ((constituency.registeredVoters2025 ?? 0) /
            constituencies.reduce(
              (total, item) => total + (item.registeredVoters2025 ?? 0),
              0,
            )) *
          100,
      })),
    },
  ];

  return {
    constituencies,
    recentElections,
    totalRegistered2025: constituencies.reduce(
      (total, constituency) => total + (constituency.registeredVoters2025 ?? 0),
      0,
    ),
  };
});

export default component$(() => {
  const landingData = useLandingData();
  const searchQuery = useSignal("");
  const detectionState = useSignal<"idle" | "loading" | "done">("idle");

  const matchingConstituencies = landingData.value.constituencies.filter(
    (constituency) => {
      const query = searchQuery.value.trim().toLowerCase();
      if (!query) return true;

      return [constituency.name, constituency.district, constituency.region]
        .join(" ")
        .toLowerCase()
        .includes(query);
    },
  );

  const detectedConstituencies = landingData.value.constituencies.slice(0, 2);

  const detectLocation = $(() => {
    detectionState.value = "loading";

    window.setTimeout(() => {
      detectionState.value = "done";
    }, 700);
  });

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
              Explore Malawi&apos;s parliamentary, presidential, and local
              government election history from 1999 to the current boundary era.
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
                Browse samples
              </a>
            </div>
          </div>

          <div class="border-l editorial-rule pl-6">
            <p class="text-sm uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Source-backed MVP samples
            </p>
            <div class="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
              <StatValue
                label="constituencies"
                value={landingData.value.constituencies.length.toString()}
              />
              <StatValue label="boundary seats" value="229" />
              <StatValue
                label="2025 registered"
                value={landingData.value.totalRegistered2025.toLocaleString()}
              />
              <StatValue label="local wards" value="2014" />
            </div>
          </div>
        </div>
      </section>

      <section
        id="find"
        class="page-shell grid gap-8 py-12 lg:grid-cols-[1fr_1fr]"
      >
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Search
          </p>
          <label class="mt-4 block" for="constituency-search">
            <span class="sr-only">Search by constituency or district</span>
            <input
              id="constituency-search"
              class="w-full border border-[var(--color-rule)] bg-[var(--color-panel)] px-4 py-4 text-lg outline-none focus:border-[var(--color-ink)]"
              placeholder="Search by constituency or district"
              type="search"
              value={searchQuery.value}
              onInput$={(_, element) => {
                searchQuery.value = element.value;
              }}
            />
          </label>
          <div class="mt-4 grid gap-3">
            {matchingConstituencies.slice(0, 3).map((constituency) => (
              <ConstituencySearchCard
                key={constituency.id}
                constituency={constituency}
              />
            ))}
            {matchingConstituencies.length === 0 && (
              <p class="border editorial-rule px-4 py-5 text-[var(--color-muted)]">
                No sample constituency matches that search yet.
              </p>
            )}
          </div>
        </div>

        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Mock location detection
          </p>
          <div class="mt-4 border editorial-rule bg-[var(--color-panel)] p-5">
            <p class="text-lg font-semibold">
              Use nearby source-backed samples
            </p>
            <p class="mt-2 text-sm leading-6 text-[var(--color-muted)]">
              This is a UI-only flow for the MVP. It does not request browser
              geolocation.
            </p>
            <button
              class="mt-5 border border-[var(--color-ink)] px-4 py-3 font-semibold disabled:cursor-wait disabled:opacity-60"
              disabled={detectionState.value === "loading"}
              type="button"
              onClick$={detectLocation}
            >
              {detectionState.value === "loading"
                ? "Detecting..."
                : "Detect my location"}
            </button>

            {detectionState.value === "done" && (
              <div class="mt-6 border-t editorial-rule pt-5">
                <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                  Location detected
                </p>
                <div class="mt-3 grid gap-3">
                  {detectedConstituencies.map((constituency) => (
                    <ConstituencySearchCard
                      key={constituency.id}
                      constituency={constituency}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section class="border-y editorial-rule">
        <div class="page-shell py-12">
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Recent elections
          </p>
          <div class="mt-5 grid gap-4 lg:grid-cols-3">
            {landingData.value.recentElections.map((election) => (
              <ElectionStripCard key={election.year} election={election} />
            ))}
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
            text="Search constituency and district samples from the local civic-data extract."
          />
          <StepCard
            label="2"
            title="Compare history"
            text="Track winners, vote share, and 193-seat boundary-era results."
          />
          <StepCard
            label="3"
            title="Check provenance"
            text="Surface source documents, page numbers, and extracted record IDs."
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
    href={`/constituency/${constituency.id}/`}
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="font-semibold">{constituency.name}</p>
        <p class="mt-1 text-sm text-[var(--color-muted)]">
          {constituency.district}, {constituency.region}
        </p>
      </div>
      <span class="text-sm font-semibold">
        {constituency.latestYear ?? "Source"}
      </span>
    </div>
    {constituency.latestWinner && (
      <p class="mt-3 text-sm text-[var(--color-muted)]">
        Latest sample: {constituency.latestWinner} ({constituency.latestParty}){" "}
        with {constituency.latestShare?.toFixed(1)}%.
      </p>
    )}
  </a>
));

export const ElectionStripCard = component$<{ election: RecentElection }>(
  ({ election }) => (
    <article class="border editorial-rule bg-[var(--color-panel)] p-5">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="font-[var(--font-heading)] text-3xl">{election.year}</h2>
        <p class="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          {election.type}
        </p>
      </div>
      <div
        class="mt-5 flex h-3 overflow-hidden border border-[var(--color-rule)]"
        aria-label={`${election.year} party distribution preview`}
      >
        {election.segments.map((segment, index) => (
          <span
            key={`${segment.party}-${index}`}
            class="block h-full"
            style={{
              width: `${segment.percentage}%`,
              backgroundColor: getPartyColor(segment.party),
            }}
            title={`${segment.party}: ${segment.percentage.toFixed(1)}%`}
          />
        ))}
      </div>
      <p class="mt-4 text-sm leading-6 text-[var(--color-muted)]">
        {election.note}
      </p>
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
        "Search source-backed Malawi constituency election samples and explore recent civic data.",
    },
  ],
};
