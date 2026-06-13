import { component$ } from "@builder.io/qwik";
import { getPartyColor } from "@/lib/party-colors";

export const PartyLegend = component$<{ parties: string[] }>(({ parties }) => {
  const uniqueParties = [...new Set(parties)];

  return (
    <ul class="legend">
      {uniqueParties.map((party) => (
        <li key={party} class="legend-item">
          <span
            class="legend-swatch"
            style={{ backgroundColor: getPartyColor(party) }}
          />
          <span>{party}</span>
        </li>
      ))}
    </ul>
  );
});
