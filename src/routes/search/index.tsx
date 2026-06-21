import { component$ } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { loadConstituencyDirectory } from "@/lib/civic-api.server";
import type { ConstituencySummary } from "@/lib/constituency-summaries";
import { resolveGraphqlUrl } from "@/lib/graphql.server";

const PAGE_SIZE = 50;

export const useSearchData = routeLoader$(async ({ env, url }) => {
  const query = url.searchParams.get("q") ?? "";
  const requestedPage = Number.parseInt(
    url.searchParams.get("page") ?? "1",
    10,
  );
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const offset = (page - 1) * PAGE_SIZE;
  const endpoint = resolveGraphqlUrl((name) => env.get(name));

  try {
    const directory = await loadConstituencyDirectory(endpoint, {
      query,
      limit: PAGE_SIZE,
      offset,
    });
    const pageCount = Math.max(1, Math.ceil(directory.totalCount / PAGE_SIZE));
    return {
      available: true as const,
      constituencies: directory.constituencies,
      query,
      totalCount: directory.totalCount,
      page,
      pageCount,
      offset,
      hasPrevious: page > 1,
      hasNext: page < pageCount,
      error: null,
    };
  } catch (error) {
    console.error("Failed to load constituency directory", error);
    return {
      available: false as const,
      constituencies: [] as ConstituencySummary[],
      query,
      totalCount: 0,
      page,
      pageCount: 1,
      offset,
      hasPrevious: false,
      hasNext: false,
      error: "The constituency directory is temporarily unavailable.",
    };
  }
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
          Constituency Directory
        </h1>
        <p class="mt-4 max-w-2xl text-[var(--color-muted)]">
          Current constituencies from Malawi&apos;s active 229-seat boundary
          set.
        </p>
      </div>

      {!searchData.value.available && (
        <p
          class="mt-8 border border-red-700 bg-red-50 p-4 text-red-900"
          aria-live="polite"
        >
          {searchData.value.error}
        </p>
      )}

      <form class="mt-8 grid gap-3 md:grid-cols-[1fr_auto]" method="get">
        <label for="browse-search">
          <span class="sr-only">Search constituencies</span>
          <input
            class="w-full border border-[var(--color-rule)] bg-[var(--color-panel)] px-4 py-4 text-lg outline-none focus:border-[var(--color-ink)]"
            defaultValue={searchData.value.query}
            id="browse-search"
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

      <p class="mt-4 text-sm text-[var(--color-muted)]">
        Showing{" "}
        {searchData.value.constituencies.length > 0
          ? `${searchData.value.offset + 1}-${searchData.value.offset + searchData.value.constituencies.length}`
          : "0"}{" "}
        of {searchData.value.totalCount} constituencies
        {searchData.value.query ? ` for "${searchData.value.query}"` : ""}.
      </p>

      <div class="mt-8 grid gap-4">
        {searchData.value.constituencies.map((constituency) => (
          <a
            key={constituency.id}
            class="block border editorial-rule bg-[var(--color-panel)] p-5 hover:border-[var(--color-ink)]"
            href={`/constituency/${constituency.slug}/`}
          >
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="text-xl font-semibold">{constituency.name}</h2>
                <p class="mt-1 text-sm text-[var(--color-muted)]">
                  {constituency.region} Region
                </p>
              </div>
              <div class="text-right text-sm">
                <p class="font-semibold">{constituency.code ?? "No code"}</p>
                <p class="text-[var(--color-muted)]">
                  {constituency.boundarySetCode}
                </p>
              </div>
            </div>
          </a>
        ))}
        {searchData.value.available &&
          searchData.value.constituencies.length === 0 && (
            <p class="border editorial-rule bg-[var(--color-panel)] p-5 text-[var(--color-muted)]">
              No current constituency matches that search.
            </p>
          )}
      </div>

      {searchData.value.available && searchData.value.pageCount > 1 && (
        <nav
          aria-label="Constituency directory pages"
          class="mt-8 flex items-center justify-between border-t editorial-rule pt-5"
        >
          {searchData.value.hasPrevious ? (
            <a
              class="border editorial-rule px-4 py-3 font-semibold"
              href={directoryPageUrl(
                searchData.value.query,
                searchData.value.page - 1,
              )}
            >
              Previous
            </a>
          ) : (
            <span />
          )}
          <span class="text-sm text-[var(--color-muted)]">
            Page {searchData.value.page} of {searchData.value.pageCount}
          </span>
          {searchData.value.hasNext ? (
            <a
              class="border editorial-rule px-4 py-3 font-semibold"
              href={directoryPageUrl(
                searchData.value.query,
                searchData.value.page + 1,
              )}
            >
              Next
            </a>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
});

function directoryPageUrl(query: string, page: number): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", page.toString());
  const search = params.toString();
  return search ? `/search/?${search}` : "/search/";
}

export const head: DocumentHead = {
  title: "Browse Constituencies | myConstituency",
  meta: [
    {
      name: "description",
      content: "Browse Malawi constituencies from the current boundary set.",
    },
  ],
};
