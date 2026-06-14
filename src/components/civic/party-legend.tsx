import { component$ } from "@builder.io/qwik";
import { getPartyColor } from "@/lib/party-colors";

export const PartyLegend = component$<{ parties: string[] }>(({ parties }) => {
  const uniqueParties = [...new Set(parties)];

  return (
    <ul class="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--color-muted)]">
      {uniqueParties.map((party) => (
        <li key={party} class="flex items-center gap-2">
          <span
            class="size-2.5"
            style={{ backgroundColor: getPartyColor(party) }}
          />
          <span>{party}</span>
        </li>
      ))}
    </ul>
  );
});
