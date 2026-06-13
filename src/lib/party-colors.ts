import { PARTIES } from "@/data/parties";

export function getPartyColor(abbr: string): string {
  if (abbr in PARTIES) {
    return PARTIES[abbr as keyof typeof PARTIES].color;
  }

  return getDeterministicPartyColor(abbr);
}

function getDeterministicPartyColor(value: string): string {
  let hash = 0;

  for (let index = 0; index < value.length; index++) {
    hash = value.charCodeAt(index) + ((hash << 5) - hash);
  }

  const hue = Math.abs(hash) % 360;

  return `hsl(${hue} 55% 42%)`;
}
