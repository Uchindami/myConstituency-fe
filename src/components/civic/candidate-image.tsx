import { component$ } from "@builder.io/qwik";
import { getPartyColor } from "@/lib/party-colors";

export const CandidateImage = component$<{
  name: string;
  party: string;
  imageUrl?: string | null;
}>(({ name, party, imageUrl }) => {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (imageUrl) {
    return (
      <img
        alt={`${name}, ${party} candidate`}
        class="candidate-image"
        height={48}
        src={imageUrl}
        width={48}
      />
    );
  }

  return (
    <div
      class="candidate-initials"
      style={{
        backgroundColor: getPartyColor(party),
        borderColor: getPartyColor(party),
      }}
      aria-label={`${name}, ${party} candidate`}
      role="img"
    >
      {initials || party}
    </div>
  );
});
