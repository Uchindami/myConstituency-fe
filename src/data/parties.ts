export const PARTIES = {
  MCP: {
    name: "Malawi Congress Party",
    abbr: "MCP",
    color: "#C8102E",
    secondary: "#007A33",
  },
  DPP: {
    name: "Democratic Progressive Party",
    abbr: "DPP",
    color: "#003087",
  },
  UDF: {
    name: "United Democratic Front",
    abbr: "UDF",
    color: "#FFD700",
    secondary: "#003087",
  },
  UTM: {
    name: "United Transformation Movement",
    abbr: "UTM",
    color: "#8B0000",
  },
  PP: {
    name: "People's Party",
    abbr: "PP",
    color: "#FF6B00",
  },
  AFORD: {
    name: "Alliance for Democracy",
    abbr: "AFORD",
    color: "#228B22",
  },
  IND: {
    name: "Independent",
    abbr: "IND",
    color: "#9CA3AF",
  },
} as const;

export type PartyAbbr = keyof typeof PARTIES;
