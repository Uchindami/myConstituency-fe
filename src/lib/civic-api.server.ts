import { graphqlRequest } from "@/lib/graphql.server";
import type {
  CandidateResult,
  ConstituencyProfile,
  DataSource,
  ElectionResult,
  ElectionType,
  GeoJsonGeometry,
  ProvisionalElectionRecord,
} from "@/lib/civic-types";
import type { ConstituencySummary } from "@/lib/constituency-summaries";

const ACTIVE_BOUNDARY_SET = "MW-PARL-229";

type BackendDirectoryItem = {
  id: string;
  code?: string | null;
  name: string;
  slug: string;
  region: string;
  boundarySet: { code: string };
};

type BackendDirectoryPage = {
  constituencyDirectory: {
    items: BackendDirectoryItem[];
    totalCount: number;
  };
};

export type RecentElection = {
  id: string;
  name: string;
  slug: string;
  year: number;
  type: string;
  boundarySetCode: string;
  resultStatus?: string;
};

type BackendElection = {
  id: string;
  name: string;
  slug?: string;
  year: number;
  type: string;
  boundarySet: { code: string };
  resultStatus?: string | null;
};

type BackendProvisionalResult = {
  recordId: string;
  component: "PRESIDENTIAL" | "PARLIAMENTARY" | "LOCAL_GOVERNMENT";
  resultStatus: "UNOFFICIAL_DRAFT";
  sourceStatus: string;
  payload: Record<string, unknown>;
};

type LandingResponse = BackendDirectoryPage & {
  elections: BackendElection[];
  presidentialPreview: BackendProvisionalResult[];
  parliamentaryPreview: BackendProvisionalResult[];
  localGovernmentPreview: BackendProvisionalResult[];
};

type BackendSource = {
  title: string;
  publisher?: string | null;
  sourceType: string;
  reliability: string;
  url?: string | null;
};

type BackendConstituency = {
  id: string;
  code?: string | null;
  name: string;
  slug: string;
  region: string;
  boundarySet: {
    code: string;
    name: string;
    constituencyCount?: number | null;
    wardCount?: number | null;
  };
  wards: Array<{
    id: string;
    code?: string | null;
    name: string;
    slug: string;
    type: string;
  }>;
  pollingCentres: Array<{
    id: string;
    name: string;
    slug: string;
    wardCode?: string | null;
    wardName?: string | null;
    districtName?: string | null;
    region?: string | null;
    location: { longitude: number; latitude: number };
    sourceLabel: string;
  }>;
  currentBoundary?: {
    geometry?: GeoJsonGeometry | null;
    centroid?: GeoJsonGeometry | null;
    areaKm2?: number | null;
    sourceLabel?: string | null;
  } | null;
  latestVoterRegistration?: {
    year: number;
    registeredVoters?: number | null;
  } | null;
  sources: BackendSource[];
};

type BackendCandidateResult = {
  id: string;
  votes: number;
  rank?: number | null;
  isWinner: boolean;
  voteSharePercent?: number | null;
  candidate: {
    id: string;
    ballotName?: string | null;
    person: { fullName: string };
    party: {
      name: string;
      abbreviation: string;
      colorHex?: string | null;
    };
  };
};

type BackendContest = {
  id: string;
  contestType: string;
  resultStatus: string;
  office: { code: string; name: string; level: string };
  summary: {
    registeredVoters?: number | null;
    totalVotesCast?: number | null;
    validVotes?: number | null;
    rejectedVotes?: number | null;
    turnoutPercentage?: number | null;
  };
  results: BackendCandidateResult[];
  sources: BackendSource[];
};

type ConstituencyProfileResponse = {
  current?: BackendConstituency | null;
  constituencyElectionHistory: Array<{
    election: BackendElection;
    contest: BackendContest;
  }>;
};

const LANDING_QUERY = `
  query FrontendLanding {
    constituencyDirectory(
      filter: { boundarySetCode: "${ACTIVE_BOUNDARY_SET}", status: ACTIVE }
      pagination: { limit: 4, offset: 0 }
    ) {
      totalCount
      items { id code name slug region boundarySet { code } }
    }
    elections(pagination: { limit: 20, offset: 0 }) {
      id
      name
      slug
      year
      type
      resultStatus
      boundarySet { code }
    }
    presidentialPreview: provisionalElectionResults(
      electionKey: "2025-general"
      filter: { component: PRESIDENTIAL }
      pagination: { limit: 2, offset: 0 }
    ) { recordId component resultStatus sourceStatus payload }
    parliamentaryPreview: provisionalElectionResults(
      electionKey: "2025-general"
      filter: { component: PARLIAMENTARY }
      pagination: { limit: 2, offset: 0 }
    ) { recordId component resultStatus sourceStatus payload }
    localGovernmentPreview: provisionalElectionResults(
      electionKey: "2025-general"
      filter: { component: LOCAL_GOVERNMENT }
      pagination: { limit: 2, offset: 0 }
    ) { recordId component resultStatus sourceStatus payload }
  }
`;

const PROVISIONAL_CONSTITUENCY_QUERY = `
  query FrontendProvisionalResults(
    $constituencyCode: String
    $districtName: String
  ) {
    parliamentary: provisionalElectionResults(
      electionKey: "2025-general"
      filter: { component: PARLIAMENTARY, constituencyCode: $constituencyCode }
      pagination: { limit: 100, offset: 0 }
    ) { recordId component resultStatus sourceStatus payload }
    presidential: provisionalElectionResults(
      electionKey: "2025-general"
      filter: { component: PRESIDENTIAL, districtName: $districtName }
      pagination: { limit: 100, offset: 0 }
    ) { recordId component resultStatus sourceStatus payload }
    localGovernment: provisionalElectionResults(
      electionKey: "2025-general"
      filter: { component: LOCAL_GOVERNMENT, constituencyCode: $constituencyCode }
      pagination: { limit: 100, offset: 0 }
    ) { recordId component resultStatus sourceStatus payload }
  }
`;

type ProvisionalConstituencyResponse = {
  parliamentary: BackendProvisionalResult[];
  presidential: BackendProvisionalResult[];
  localGovernment: BackendProvisionalResult[];
};

const DIRECTORY_QUERY = `
  query FrontendDirectory($search: String, $limit: Int!, $offset: Int!) {
    constituencyDirectory(
      filter: {
        search: $search
        boundarySetCode: "${ACTIVE_BOUNDARY_SET}"
        status: ACTIVE
      }
      pagination: { limit: $limit, offset: $offset }
    ) {
      totalCount
      items { id code name slug region boundarySet { code } }
    }
  }
`;

const CONSTITUENCY_DETAIL_QUERY = `
  query FrontendConstituencyDetail($slug: String!) {
    current: constituency(slug: $slug, boundarySetCode: "${ACTIVE_BOUNDARY_SET}") {
      id
      code
      name
      slug
      region
      boundarySet { code name constituencyCount wardCount }
      wards { id code name slug type }
      pollingCentres {
        id
        name
        slug
        wardCode
        wardName
        districtName
        region
        location { longitude latitude }
        sourceLabel
      }
      currentBoundary { geometry centroid areaKm2 sourceLabel }
      latestVoterRegistration { year registeredVoters }
      sources { title publisher sourceType reliability url }
    }
    constituencyElectionHistory(
      slug: $slug
      types: [GENERAL, PARLIAMENTARY, BY_ELECTION]
    ) {
      election { id name year type boundarySet { code } }
      contest {
        id
        contestType
        resultStatus
        office { code name level }
        summary {
          registeredVoters
          totalVotesCast
          validVotes
          rejectedVotes
          turnoutPercentage
        }
        results {
          id
          votes
          rank
          isWinner
          voteSharePercent
          candidate {
            id
            ballotName
            person { fullName }
            party { name abbreviation colorHex }
          }
        }
        sources { title publisher sourceType reliability url }
      }
    }
  }
`;

export type ConstituencyDirectoryResult = {
  constituencies: ConstituencySummary[];
  totalCount: number;
  limit: number;
  offset: number;
};

export async function loadLandingData(endpoint: string): Promise<{
  constituencies: ConstituencySummary[];
  totalCount: number;
  recentElections: RecentElection[];
  provisionalPreview: ProvisionalElectionRecord[];
}> {
  const data = await graphqlRequest<LandingResponse>(endpoint, LANDING_QUERY);

  return {
    constituencies: data.constituencyDirectory.items.map(mapConstituencySummary),
    totalCount: data.constituencyDirectory.totalCount,
    recentElections: mapRecentElections(data.elections),
    provisionalPreview: [
      ...data.presidentialPreview,
      ...data.parliamentaryPreview,
      ...data.localGovernmentPreview,
    ].map(mapProvisionalResult),
  };
}

export async function loadConstituencyDirectory(
  endpoint: string,
  options: { query: string; limit: number; offset: number },
): Promise<ConstituencyDirectoryResult> {
  const data = await graphqlRequest<BackendDirectoryPage>(
    endpoint,
    DIRECTORY_QUERY,
    {
      search: options.query.trim() || null,
      limit: options.limit,
      offset: options.offset,
    },
  );

  return {
    constituencies: data.constituencyDirectory.items.map(mapConstituencySummary),
    totalCount: data.constituencyDirectory.totalCount,
    limit: options.limit,
    offset: options.offset,
  };
}

export async function loadConstituencyProfile(
  endpoint: string,
  slug: string,
): Promise<ConstituencyProfile | null> {
  const data = await graphqlRequest<ConstituencyProfileResponse>(
    endpoint,
    CONSTITUENCY_DETAIL_QUERY,
    { slug },
  );
  const current = data.current;

  if (!current) return null;

  const parliamentaryResults = data.constituencyElectionHistory
    .flatMap(mapParliamentaryResult)
    .filter(
      (result, index, list) =>
        list.findIndex((entry) => entry.contestId === result.contestId) === index,
    )
    .sort((left, right) => left.electionYear - right.electionYear);
  const districtName =
    current.pollingCentres.find((centre) => centre.districtName)?.districtName ??
    undefined;
  const provisional = await graphqlRequest<ProvisionalConstituencyResponse>(
    endpoint,
    PROVISIONAL_CONSTITUENCY_QUERY,
    {
      constituencyCode: current.code ?? null,
      districtName: districtName ?? null,
    },
  );

  return {
    id: current.id,
    slug: current.slug,
    code: current.code ?? undefined,
    name: current.name,
    region: formatEnumLabel(current.region),
    districtName,
    boundarySet: {
      code: current.boundarySet.code,
      name: current.boundarySet.name,
      constituencyCount: current.boundarySet.constituencyCount ?? undefined,
      wardCount: current.boundarySet.wardCount ?? undefined,
    },
    wards: current.wards.map((ward) => ({
      id: ward.id,
      code: ward.code ?? undefined,
      name: ward.name,
      slug: ward.slug,
      type: formatEnumLabel(ward.type),
    })),
    registrationCentres: current.pollingCentres.map((centre) => ({
      id: centre.id,
      name: centre.name,
      slug: centre.slug,
      wardCode: centre.wardCode ?? undefined,
      wardName: centre.wardName ?? undefined,
      districtName: centre.districtName ?? undefined,
      region: centre.region ? formatEnumLabel(centre.region) : undefined,
      longitude: centre.location.longitude,
      latitude: centre.location.latitude,
      sourceLabel: centre.sourceLabel,
    })),
    currentBoundary: current.currentBoundary
      ? {
          geometry: current.currentBoundary.geometry ?? undefined,
          centroid: current.currentBoundary.centroid ?? undefined,
          areaKm2: current.currentBoundary.areaKm2 ?? undefined,
          sourceLabel: current.currentBoundary.sourceLabel ?? undefined,
        }
      : undefined,
    latestVoterRegistration: current.latestVoterRegistration
      ? {
          year: current.latestVoterRegistration.year,
          registeredVoters:
            current.latestVoterRegistration.registeredVoters ?? undefined,
        }
      : undefined,
    parliamentaryResults,
    provisionalResults: [
      ...provisional.parliamentary,
      ...provisional.presidential,
      ...provisional.localGovernment,
    ].map(mapProvisionalResult),
    sources: current.sources.map(mapSource),
  };
}

function mapConstituencySummary(
  constituency: BackendDirectoryItem,
): ConstituencySummary {
  return {
    id: constituency.id,
    slug: constituency.slug,
    code: constituency.code ?? undefined,
    name: constituency.name,
    region: formatEnumLabel(constituency.region),
    boundarySetCode: constituency.boundarySet.code,
  };
}

function mapRecentElections(elections: BackendElection[]): RecentElection[] {
  return elections
    .filter((election): election is BackendElection & { slug: string } =>
      Boolean(election.slug),
    )
    .map((election) => ({
      id: election.id,
      name: election.name,
      slug: election.slug,
      year: election.year,
      type: formatEnumLabel(election.type),
      boundarySetCode: election.boundarySet.code,
      resultStatus: election.resultStatus ?? undefined,
    }))
    .sort((left, right) => right.year - left.year)
    .slice(0, 3);
}

function mapProvisionalResult(
  record: BackendProvisionalResult,
): ProvisionalElectionRecord {
  const payload = record.payload;
  const source = isObject(payload._source) ? payload._source : {};
  return {
    recordId: record.recordId,
    component: record.component,
    resultStatus: record.resultStatus,
    sourceStatus: record.sourceStatus,
    candidateName: optionalString(payload.candidate_name),
    party: optionalString(payload.party_raw),
    votes: optionalNumber(payload.votes),
    constituencyCode: optionalString(payload.constituency_code),
    districtName: optionalString(payload.district_name),
    wardCode: optionalString(payload.ward_code),
    rawText: optionalString(payload.raw_text),
    sourceUrl: optionalString(source.url_or_path),
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function mapParliamentaryResult(history: {
  election: BackendElection;
  contest: BackendContest;
}): ElectionResult[] {
  const { contest, election } = history;
  if (
    contest.contestType !== "PARLIAMENTARY" &&
    contest.office.code !== "MEMBER_OF_PARLIAMENT"
  ) {
    return [];
  }

  const candidates = mapCandidates(contest.results, contest.summary.validVotes);
  const winner =
    candidates.find((candidate) => candidate.isWinner) ?? candidates[0];
  if (!winner) return [];

  return [
    {
      contestId: contest.id,
      electionName: election.name,
      electionYear: election.year,
      electionType: mapElectionType(election.type),
      boundaryVersion:
        election.boundarySet.code === ACTIVE_BOUNDARY_SET ? "2022" : "pre-2022",
      boundarySetCode: election.boundarySet.code,
      winner,
      candidates,
      registeredVoters: contest.summary.registeredVoters ?? undefined,
      totalValidVotes: contest.summary.validVotes ?? undefined,
      spoiltVotes: contest.summary.rejectedVotes ?? undefined,
      turnoutPercentage: contest.summary.turnoutPercentage ?? undefined,
      sources: contest.sources.map(mapSource),
    },
  ];
}

function mapCandidates(
  results: BackendCandidateResult[],
  validVotes?: number | null,
): CandidateResult[] {
  const fallbackTotal =
    validVotes && validVotes > 0
      ? validVotes
      : results.reduce((total, result) => total + result.votes, 0);

  return [...results]
    .sort((left, right) => {
      if (left.rank != null && right.rank != null) return left.rank - right.rank;
      return right.votes - left.votes;
    })
    .map((result, index) => ({
      candidateId: result.candidate.id,
      name: result.candidate.ballotName || result.candidate.person.fullName,
      party: result.candidate.party.abbreviation,
      votes: result.votes,
      voteShare:
        result.voteSharePercent ??
        (fallbackTotal > 0 ? (result.votes / fallbackTotal) * 100 : 0),
      imageUrl: null,
      isWinner: result.isWinner || result.rank === 1 || index === 0,
      sourceRecordId: result.id,
    }));
}

function mapSource(source: BackendSource): DataSource {
  return {
    name: source.publisher || "Civic data source",
    documentName: source.title,
    url: source.url ?? undefined,
    confidence: formatEnumLabel(source.reliability),
    note: formatEnumLabel(source.sourceType),
  };
}

function mapElectionType(value: string): ElectionType {
  switch (value) {
    case "GENERAL":
      return "general";
    case "PARLIAMENTARY":
      return "parliamentary";
    case "PRESIDENTIAL":
      return "presidential";
    case "LOCAL":
      return "local";
    case "BY_ELECTION":
      return "by-election";
    default:
      return "unknown";
  }
}

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
