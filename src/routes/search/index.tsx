import { component$ } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { MOCK_CONSTITUENCIES } from "@/data/mock/constituencies";
import {
  searchConstituencySummaries,
  summarizeConstituency,
} from "@/lib/constituency-summaries";

export const useSearchData = routeLoader$(({ url }) => {
  const query = url.searchParams.get("q") ?? "";
  const constituencies = MOCK_CONSTITUENCIES.map(summarizeConstituency);
  const matches = searchConstituencySummaries(constituencies, query);

  return {
    constituencies: matches,
    query,
    totalCount: constituencies.length,
  };
});

export default component$(() => {
  const searchData = useSearchData();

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

      <form class="mt-8 grid gap-3 md:grid-cols-[1fr_auto]" method="get">
        <label for="browse-search">
          <span class="sr-only">Search constituency samples</span>
          <input
            class="w-full border border-[var(--color-rule)] bg-[var(--color-panel)] px-4 py-4 text-lg outline-none focus:border-[var(--color-ink)]"
            defaultValue={searchData.value.query}
            id="browse-search"
            name="q"
            placeholder="Search by constituency, district, party, or ward"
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

      <p class="mt-4 text-sm text-[var(--color-muted)]">
        Showing {searchData.value.constituencies.length} of{" "}
        {searchData.value.totalCount} source-backed samples
        {searchData.value.query ? ` for "${searchData.value.query}"` : ""}.
      </p>

      <div class="mt-8 grid gap-4">
        {searchData.value.constituencies.map((constituency) => (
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
        {searchData.value.constituencies.length === 0 && (
          <p class="border editorial-rule bg-[var(--color-panel)] p-5 text-[var(--color-muted)]">
            No source-backed constituency sample matches that search yet.
          </p>
        )}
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
