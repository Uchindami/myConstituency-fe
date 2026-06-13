import { component$ } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";
import { PARTIES } from "@/data/parties";
import { MOCK_CONSTITUENCIES } from "@/data/mock/constituencies";

export default component$(() => {
  const trackedParties = Object.values(PARTIES);

  return (
    <main class="page-shell py-12">
      <section class="border-y editorial-rule py-12">
        <p class="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
          Malawi civic data platform
        </p>
        <h1 class="max-w-3xl font-[var(--font-heading)] text-5xl leading-tight md:text-6xl">
          Know Your Constituency
        </h1>
        <p class="mt-5 max-w-2xl text-lg leading-8 text-[var(--color-muted)]">
          Explore parliamentary, presidential, and local government election
          history through maps, party dominance, and constituency-level results.
        </p>
      </section>

      <section class="grid gap-6 py-10 md:grid-cols-3">
        <div class="border-t editorial-rule pt-4">
          <p class="text-sm uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Foundation
          </p>
          <p class="mt-3 text-3xl font-semibold">{trackedParties.length}</p>
          <p class="mt-2 text-sm text-[var(--color-muted)]">
            authoritative party colors registered
          </p>
        </div>
        <div class="border-t editorial-rule pt-4">
          <p class="text-sm uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Mock data
          </p>
          <p class="mt-3 text-3xl font-semibold">
            {MOCK_CONSTITUENCIES.length}
          </p>
          <p class="mt-2 text-sm text-[var(--color-muted)]">
            constituencies staged for the next phase
          </p>
        </div>
        <div class="border-t editorial-rule pt-4">
          <p class="text-sm uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Boundary era
          </p>
          <p class="mt-3 text-3xl font-semibold">193 to 229</p>
          <p class="mt-2 text-sm text-[var(--color-muted)]">
            constituency transition tracked in the data contract
          </p>
        </div>
      </section>
    </main>
  );
});

export const head: DocumentHead = {
  title: "myConstituency",
  meta: [
    {
      name: "description",
      content:
        "A QwikCity civic data platform for Malawi constituency election history.",
    },
  ],
};
