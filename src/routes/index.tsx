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
      <section class="section-border-bottom">
        <div class="page-shell hero-grid">
          <div>
            <p class="eyebrow mb-sm">Malawi civic data platform</p>
            <h1 class="title-xl">Know Your Constituency</h1>
            <p class="lead">
              Explore Malawi&apos;s parliamentary, presidential, and local
              government election history from 1999 to the current boundary era.
            </p>
            <div class="row-wrap mt-xl">
              <a class="button button-primary" href="#find">
                Find a constituency
              </a>
              <a class="button button-secondary" href="/search/">
                Browse samples
              </a>
            </div>
          </div>

          <div class="rule-left">
            <p class="eyebrow">Source-backed MVP samples</p>
            <div class="stats-grid mt-lg">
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

      <section id="find" class="page-shell grid-two section-pad">
        <div>
          <p class="eyebrow">Search</p>
          <label class="form-label" for="constituency-search">
            <span class="sr-only">Search by constituency or district</span>
            <input
              id="constituency-search"
              class="input-search"
              placeholder="Search by constituency or district"
              type="search"
              value={searchQuery.value}
              onInput$={(_, element) => {
                searchQuery.value = element.value;
              }}
            />
          </label>
          <div class="card-grid mt-md">
            {matchingConstituencies.slice(0, 3).map((constituency) => (
              <ConstituencySearchCard
                key={constituency.id}
                constituency={constituency}
              />
            ))}
            {matchingConstituencies.length === 0 && (
              <p class="panel muted">
                No sample constituency matches that search yet.
              </p>
            )}
          </div>
        </div>

        <div>
          <p class="eyebrow">Mock location detection</p>
          <div class="panel mt-md">
            <p class="font-semibold">Use nearby source-backed samples</p>
            <p class="mt-sm text-sm muted">
              This is a UI-only flow for the MVP. It does not request browser
              geolocation.
            </p>
            <button
              class="button mt-lg"
              disabled={detectionState.value === "loading"}
              type="button"
              onClick$={detectLocation}
            >
              {detectionState.value === "loading"
                ? "Detecting..."
                : "Detect my location"}
            </button>

            {detectionState.value === "done" && (
              <div class="rule-top mt-lg">
                <p class="eyebrow">Location detected</p>
                <div class="card-grid mt-sm">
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

      <section class="section-border-y">
        <div class="page-shell section-pad">
          <p class="eyebrow">Recent elections</p>
          <div class="election-grid mt-lg">
            {landingData.value.recentElections.map((election) => (
              <ElectionStripCard key={election.year} election={election} />
            ))}
          </div>
        </div>
      </section>

      <section class="page-shell grid-two landing-how-grid section-pad">
        <div>
          <p class="eyebrow">How it works</p>
          <h2 class="title-md mt-sm">
            Built around boundaries, votes, and sources.
          </h2>
        </div>
        <div class="steps-grid">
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
    <div class="rule-top">
      <p class="stat-value">{value}</p>
      <p class="stat-label">{label}</p>
    </div>
  ),
);

export const ConstituencySearchCard = component$<{
  constituency: ConstituencySummary;
}>(({ constituency }) => (
  <a class="panel-link" href={`/constituency/${constituency.id}/`}>
    <div class="row-between">
      <div>
        <p class="font-semibold">{constituency.name}</p>
        <p class="mt-xs text-sm muted">
          {constituency.district}, {constituency.region}
        </p>
      </div>
      <span class="text-sm font-semibold">
        {constituency.latestYear ?? "Source"}
      </span>
    </div>
    {constituency.latestWinner && (
      <p class="mt-sm text-sm muted">
        Latest sample: {constituency.latestWinner} ({constituency.latestParty}){" "}
        with {constituency.latestShare?.toFixed(1)}%.
      </p>
    )}
  </a>
));

export const ElectionStripCard = component$<{ election: RecentElection }>(
  ({ election }) => (
    <article class="panel">
      <div class="row-between">
        <h2 class="title-md">{election.year}</h2>
        <p class="eyebrow">{election.type}</p>
      </div>
      <div
        class="party-bar party-bar-md party-bar-framed mt-lg"
        aria-label={`${election.year} party distribution preview`}
      >
        {election.segments.map((segment, index) => (
          <span
            key={`${segment.party}-${index}`}
            class="party-bar-segment"
            style={{
              width: `${segment.percentage}%`,
              backgroundColor: getPartyColor(segment.party),
            }}
            title={`${segment.party}: ${segment.percentage.toFixed(1)}%`}
          />
        ))}
      </div>
      <p class="mt-md text-sm muted">{election.note}</p>
    </article>
  ),
);

export const StepCard = component$<{
  label: string;
  title: string;
  text: string;
}>(({ label, title, text }) => (
  <article class="rule-top">
    <p class="text-sm font-semibold muted">{label}</p>
    <h3 class="mt-sm font-semibold">{title}</h3>
    <p class="mt-sm text-sm muted">{text}</p>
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
