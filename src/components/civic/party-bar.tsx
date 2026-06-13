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
}>(({ segments, heightClass = "party-bar-sm", label }) => (
  <div
    class={[
      "party-bar",
      heightClass,
      segments.length > 1 ? "party-bar-framed" : "",
    ]}
    aria-label={label}
    role="img"
  >
    {segments.map((segment) => (
      <span
        key={`${segment.party}-${segment.label}`}
        class="party-bar-segment"
        style={{
          width: `${segment.percentage}%`,
          backgroundColor: getPartyColor(segment.party),
        }}
        title={`${segment.label}: ${segment.percentage.toFixed(1)}%`}
      />
    ))}
  </div>
));
