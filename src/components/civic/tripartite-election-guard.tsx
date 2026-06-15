import { component$ } from "@builder.io/qwik";
import type { ElectionType } from "@/data/mock/constituencies";

export const TripartiteElectionGuard = component$<{
  electionType: ElectionType;
  electionYear: number;
}>(({ electionType, electionYear }) => {
  const isTripartite = electionType === "tripartite";

  return (
    <aside class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
        Local government results
      </p>
      <p class="mt-2 leading-7 text-[var(--color-muted)]">
        {isTripartite
          ? `No ward-level local-government extract has been attached for ${electionYear} in this MVP sample yet.`
          : `${electionYear} is not modelled as a tripartite election in this dataset, so ward-level local-government results are not shown for this year.`}
      </p>
    </aside>
  );
});
