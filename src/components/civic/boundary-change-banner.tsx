import { component$ } from "@builder.io/qwik";
import type { BoundaryVersion } from "@/data/mock/constituencies";

export const BoundaryChangeBanner = component$<{
  currentBoundary: BoundaryVersion;
  selectedBoundary: BoundaryVersion;
  currentSetCode?: string;
  selectedSetCode?: string;
}>(({ currentBoundary, selectedBoundary, currentSetCode, selectedSetCode }) => (
  <aside class="border border-[var(--color-ink)] bg-[var(--color-paper)] p-5">
    <p class="text-sm font-semibold uppercase tracking-[0.16em]">
      Boundary caution
    </p>
    <p class="mt-2 leading-7 text-[var(--color-muted)]">
      You are viewing a {selectedBoundary} election result inside the current{" "}
      {currentBoundary} constituency profile. Malawi moved from 193 to 229
      constituencies after the 2022 boundary review, so historic comparisons
      need this context.
    </p>
    {(currentSetCode || selectedSetCode) && (
      <p class="mt-3 text-sm text-[var(--color-muted)]">
        Boundary sets: current {currentSetCode ?? "unknown"}, selected result{" "}
        {selectedSetCode ?? "unknown"}.
      </p>
    )}
  </aside>
));
