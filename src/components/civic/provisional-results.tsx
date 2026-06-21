import { component$ } from "@builder.io/qwik";
import type { ProvisionalElectionRecord } from "@/lib/civic-types";

const componentLabels: Record<ProvisionalElectionRecord["component"], string> =
  {
    PRESIDENTIAL: "Presidential",
    PARLIAMENTARY: "Parliamentary",
    LOCAL_GOVERNMENT: "Local government",
  };

export const ProvisionalResults = component$<{
  records: ProvisionalElectionRecord[];
  title?: string;
  compact?: boolean;
}>(({ records, title = "2025 provisional results", compact = false }) => (
  <section class="border border-amber-700 bg-amber-50 p-5 text-amber-950 md:p-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.16em]">
          Unofficial public-source draft
        </p>
        <h2 class="mt-2 font-[var(--font-heading)] text-3xl">{title}</h2>
      </div>
      <span class="border border-amber-700 px-3 py-1 text-xs font-semibold uppercase">
        Unofficial
      </span>
    </div>
    <p class="mt-3 max-w-3xl text-sm leading-6">
      These records were extracted from public Scribd copies and have not been
      certified against official MEC result documents. Names, totals, and parsed
      fields may be incomplete.
    </p>

    {records.length ? (
      <div class={["mt-5 grid gap-3", compact ? "md:grid-cols-3" : ""]}>
        {records.map((record) => (
          <article key={record.recordId} class="border-t border-amber-700 pt-3">
            <p class="text-xs font-semibold uppercase tracking-[0.12em]">
              {componentLabels[record.component]}
              {record.districtName ? ` · ${record.districtName}` : ""}
              {record.wardCode ? ` · Ward ${record.wardCode}` : ""}
            </p>
            <p class="mt-2 font-semibold">
              {record.candidateName ?? "Unresolved result block"}
            </p>
            <p class="mt-1 text-sm">
              {[record.party, formatVotes(record.votes)]
                .filter(Boolean)
                .join(" · ") || "Structured fields are incomplete"}
            </p>
            {!compact && record.rawText && (
              <p class="mt-2 text-sm leading-6 opacity-80">{record.rawText}</p>
            )}
            {record.sourceUrl && (
              <a
                class="mt-3 inline-block text-sm font-semibold underline"
                href={record.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                View public source
              </a>
            )}
          </article>
        ))}
      </div>
    ) : (
      <p class="mt-5 border-t border-amber-700 pt-4 text-sm">
        No provisional record matches this place.
      </p>
    )}
  </section>
));

function formatVotes(votes?: number): string | undefined {
  return votes == null ? undefined : `${votes.toLocaleString()} votes`;
}
