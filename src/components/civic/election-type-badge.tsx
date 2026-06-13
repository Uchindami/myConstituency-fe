import { component$ } from "@builder.io/qwik";
import type { ElectionType } from "@/data/mock/constituencies";

const electionTypeLabels: Record<ElectionType, string> = {
  general: "General",
  tripartite: "Tripartite",
  "fresh-presidential": "Fresh presidential",
};

export const ElectionTypeBadge = component$<{
  type: ElectionType;
}>(({ type }) => <span class="badge">{electionTypeLabels[type]}</span>);
