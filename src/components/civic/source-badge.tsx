import { component$ } from "@builder.io/qwik";
import type { DataSource } from "@/data/mock/constituencies";

export const SourceBadge = component$<{ source: DataSource }>(({ source }) => (
  <article class="rule-top text-sm">
    <div class="row-wrap">
      <p class="font-semibold">{source.documentName ?? source.name}</p>
      <span class="badge">{source.confidence ?? "source"}</span>
    </div>
    {source.documentName && <p class="mt-xs muted">{source.name}</p>}
    <p class="mt-xs muted source-path">{source.urlOrPath ?? source.url}</p>
    <p class="muted">
      {source.pageNumber ? `Page ${source.pageNumber}. ` : ""}
      {source.extractedAt ? `Extracted ${source.extractedAt}.` : ""}
    </p>
  </article>
));
