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
    <main class="page-shell py-12">
      <div class="border-b editorial-rule pb-8">
        <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
          Browse
        </p>
        <h1 class="mt-3 font-[var(--font-heading)] text-5xl">
          Constituency Samples
        </h1>
        <p class="mt-4 max-w-2xl text-[var(--color-muted)]">
          Source-backed sample constituencies staged for the MVP landing and
          detail pages.
        </p>
      </div>

      <div class="mt-8 grid gap-4">
        {constituencies.value.map((constituency) => (
          <a
            key={constituency.id}
            class="block border editorial-rule bg-[var(--color-panel)] p-5 hover:border-[var(--color-ink)]"
            href={`/constituency/${constituency.id}/`}
          >
            <div class="grid gap-4 md:grid-cols-[1fr_auto]">
              <div>
                <h2 class="text-xl font-semibold">{constituency.name}</h2>
                <p class="mt-1 text-sm text-[var(--color-muted)]">
                  {constituency.district}, {constituency.region}
                </p>
                <p class="mt-3 text-sm text-[var(--color-muted)]">
                  Latest sample: {constituency.latestYear} -{" "}
                  {constituency.latestWinner} ({constituency.latestParty})
                </p>
              </div>
              <div class="grid grid-cols-2 gap-4 text-right text-sm md:min-w-64">
                <div>
                  <p class="font-semibold">
                    {constituency.registeredVoters2025?.toLocaleString() ??
                      "Pending"}
                  </p>
                  <p class="text-[var(--color-muted)]">2025 voters</p>
                </div>
                <div>
                  <p class="font-semibold">{constituency.sourceCount}</p>
                  <p class="text-[var(--color-muted)]">source records</p>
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
