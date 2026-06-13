export type BoundaryVersion = "pre-2022" | "2022";

export type ElectionType = "general" | "tripartite" | "fresh-presidential";

export type CandidateResult = {
  candidateId: string;
  name: string;
  party: string;
  votes: number;
  voteShare: number;
  imageUrl?: string | null;
  isWinner: boolean;
};

export type WardResult = {
  wardId: string;
  wardName: string;
  winner: CandidateResult;
  candidates: CandidateResult[];
};

export type DataSource = {
  name: string;
  url?: string;
  accessedAt?: string;
  confidence?: "official" | "cross-check" | "draft";
};

export type ElectionResult = {
  electionYear: number;
  electionType: ElectionType;
  boundaryVersion: BoundaryVersion;
  winner: CandidateResult;
  candidates: CandidateResult[];
  registeredVoters?: number;
  totalValidVotes?: number;
  spoiltVotes?: number;
  localGovernment?: {
    wards: WardResult[];
  };
  sources?: DataSource[];
};

export type MockConstituency = {
  id: string;
  name: string;
  district: string;
  region: string;
  boundaryVersion: BoundaryVersion;
  wards: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  results: ElectionResult[];
  dominantPartyHistory: string[];
};

export const MOCK_CONSTITUENCIES: MockConstituency[] = [];
