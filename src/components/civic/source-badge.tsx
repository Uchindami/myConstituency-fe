import { component$ } from "@builder.io/qwik";
import type { DataSource } from "@/data/mock/constituencies";

export const SourceBadge = component$<{ source: DataSource }>(({ source }) => (
  <article class="border-t editorial-rule pt-3 text-sm leading-6">
    <div class="flex flex-wrap items-center gap-2">
      <p class="font-semibold">{source.documentName ?? source.name}</p>
      <span class="border border-[var(--color-rule)] px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
        {source.confidence ?? "source"}
      </span>
    </div>
    {source.documentName && (
      <p class="mt-1 text-[var(--color-muted)]">{source.name}</p>
    )}
    <p class="mt-1 break-words text-[var(--color-muted)]">
      {source.urlOrPath ?? source.url}
    </p>
    <p class="text-[var(--color-muted)]">
      {source.pageNumber ? `Page ${source.pageNumber}. ` : ""}
      {source.extractedAt ? `Extracted ${source.extractedAt}.` : ""}
    </p>
  </article>
));
