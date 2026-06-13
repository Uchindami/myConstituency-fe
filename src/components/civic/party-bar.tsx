import { component$ } from "@builder.io/qwik";
import { getPartyColor } from "@/lib/party-colors";

export type PartyBarSegment = {
  label: string;
  party: string;
  percentage: number;
};

export const PartyBar = component$<{
  segments: PartyBarSegment[];
  heightClass?: string;
  label: string;
}>(({ segments, heightClass = "h-2", label }) => (
  <div
    class={[
      "flex overflow-hidden bg-[var(--color-rule)]",
      heightClass,
      segments.length > 1 ? "border border-[var(--color-rule)]" : "",
    ]}
    aria-label={label}
    role="img"
  >
    {segments.map((segment) => (
      <span
        key={`${segment.party}-${segment.label}`}
        class="block h-full"
        style={{
          width: `${segment.percentage}%`,
          backgroundColor: getPartyColor(segment.party),
        }}
        title={`${segment.label}: ${segment.percentage.toFixed(1)}%`}
      />
    ))}
  </div>
));
