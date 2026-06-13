import { component$ } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { MOCK_CONSTITUENCIES } from "@/data/mock/constituencies";

export const useSearchData = routeLoader$(() =>
  MOCK_CONSTITUENCIES.map((constituency) => {
    const latestResult = [...constituency.results].sort(
      (left, right) => right.electionYear - left.electionYear,
    )[0];

    return {
      id: constituency.id,
      name: constituency.name,
      district: constituency.district,
      region: constituency.region,
      wards: constituency.wards,
      sourceCount:
        (constituency.sources?.length ?? 0) +
        constituency.results.reduce(
          (total, result) => total + (result.sourceRecordIds?.length ?? 0),
          0,
        ),
      latestYear: latestResult?.electionYear,
      latestWinner: latestResult?.winner.name,
      latestParty: latestResult?.winner.party,
      registeredVoters2025:
        constituency.voterRegistration2025?.registeredVoters,
    };
  }),
);

export default component$(() => {
  const constituencies = useSearchData();

  return (
    <main class="page-shell section-pad">
      <div class="section-border-bottom">
        <p class="eyebrow">Browse</p>
        <h1 class="title-lg mt-sm">Constituency Samples</h1>
        <p class="lead">
          Source-backed sample constituencies staged for the MVP landing and
          detail pages.
        </p>
      </div>

      <div class="card-grid mt-xl">
        {constituencies.value.map((constituency) => (
          <a
            key={constituency.id}
            class="panel-link"
            href={`/constituency/${constituency.id}/`}
          >
            <div class="search-card-grid">
              <div>
                <h2 class="font-semibold">{constituency.name}</h2>
                <p class="mt-xs text-sm muted">
                  {constituency.district}, {constituency.region}
                </p>
                <p class="mt-sm text-sm muted">
                  Latest sample: {constituency.latestYear} -{" "}
                  {constituency.latestWinner} ({constituency.latestParty})
                </p>
              </div>
              <div class="stats-grid text-sm">
                <div>
                  <p class="font-semibold">
                    {constituency.registeredVoters2025?.toLocaleString() ??
                      "Pending"}
                  </p>
                  <p class="muted">2025 voters</p>
                </div>
                <div>
                  <p class="font-semibold">{constituency.sourceCount}</p>
                  <p class="muted">source records</p>
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
});

export const head: DocumentHead = {
  title: "Browse Constituencies | myConstituency",
  meta: [
    {
      name: "description",
      content: "Browse source-backed Malawi constituency samples.",
    },
  ],
};
