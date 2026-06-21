export type BoundaryVersion = "pre-2022" | "2022";

export type ElectionType =
  | "general"
  | "parliamentary"
  | "presidential"
  | "local"
  | "by-election"
  | "unknown";

export type CandidateResult = {
  candidateId: string;
  name: string;
  party: string;
  votes: number;
  voteShare: number;
  imageUrl?: string | null;
  isWinner: boolean;
  sourceRecordId?: string;
};

export type WardResult = {
  wardId: string;
  wardName: string;
  winner: CandidateResult;
  candidates: CandidateResult[];
};

export type DataSource = {
  name: string;
  documentName?: string;
  url?: string;
  urlOrPath?: string;
  accessedAt?: string;
  extractedAt?: string;
  pageNumber?: number;
  note?: string;
  confidence?: string;
};

export type ProvisionalElectionRecord = {
  recordId: string;
  component: "PRESIDENTIAL" | "PARLIAMENTARY" | "LOCAL_GOVERNMENT";
  resultStatus: "UNOFFICIAL_DRAFT";
  sourceStatus: string;
  candidateName?: string;
  party?: string;
  votes?: number;
  constituencyCode?: string;
  districtName?: string;
  wardCode?: string;
  rawText?: string;
  sourceUrl?: string;
};

export type ElectionResult = {
  contestId: string;
  electionName: string;
  electionYear: number;
  electionType: ElectionType;
  boundaryVersion: BoundaryVersion;
  boundarySetCode: string;
  constituencyCode?: string;
  winner: CandidateResult;
  candidates: CandidateResult[];
  registeredVoters?: number;
  totalValidVotes?: number;
  spoiltVotes?: number;
  turnoutPercentage?: number;
  sources?: DataSource[];
};

export type GeoJsonGeometry = Geometry;

export type ConstituencyWard = {
  id: string;
  code?: string;
  name: string;
  slug: string;
  type: string;
};

export type RegistrationCentre = {
  id: string;
  name: string;
  slug: string;
  wardCode?: string;
  wardName?: string;
  districtName?: string;
  region?: string;
  longitude: number;
  latitude: number;
  sourceLabel: string;
};

export type ConstituencyProfile = {
  id: string;
  slug: string;
  code?: string;
  name: string;
  region: string;
  districtName?: string;
  boundarySet: {
    code: string;
    name: string;
    constituencyCount?: number;
    wardCount?: number;
  };
  wards: ConstituencyWard[];
  registrationCentres: RegistrationCentre[];
  currentBoundary?: {
    geometry?: GeoJsonGeometry;
    centroid?: GeoJsonGeometry;
    areaKm2?: number;
    sourceLabel?: string;
  };
  latestVoterRegistration?: {
    year: number;
    registeredVoters?: number;
  };
  parliamentaryResults: ElectionResult[];
  provisionalResults: ProvisionalElectionRecord[];
  sources: DataSource[];
};
import type { Geometry } from "geojson";
