import { component$ } from "@builder.io/qwik";
import type { ElectionType } from "@/lib/civic-types";

export const TripartiteElectionGuard = component$<{
  electionType: ElectionType;
  electionYear: number;
}>(({ electionType, electionYear }) => {
  const couldIncludeLocalResults = electionType === "general";

  return (
    <aside class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
        Local government results
      </p>
      <p class="mt-2 leading-7 text-[var(--color-muted)]">
        {couldIncludeLocalResults
          ? `No ward-level councillor contests are available from the backend for ${electionYear}.`
          : `${electionYear} is not a general election record, so ward-level councillor results are not shown for this year.`}
      </p>
    </aside>
  );
});
