import { component$ } from "@builder.io/qwik";
import type { ElectionType } from "@/lib/civic-types";

const electionTypeLabels: Record<ElectionType, string> = {
  general: "General",
  parliamentary: "Parliamentary",
  presidential: "Presidential",
  local: "Local government",
  "by-election": "By-election",
  unknown: "Election",
};

export const ElectionTypeBadge = component$<{
  type: ElectionType;
}>(({ type }) => (
  <span class="inline-flex border border-[var(--color-rule)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
    {electionTypeLabels[type]}
  </span>
));
