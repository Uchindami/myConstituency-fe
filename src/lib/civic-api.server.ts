import { graphqlRequest } from "@/lib/graphql.server";
import type {
  CandidateResult,
  ConstituencyProfile,
  DataSource,
  ElectionResult,
  ElectionType,
  GeoJsonGeometry,
} from "@/lib/civic-types";
import type { ConstituencySummary } from "@/lib/constituency-summaries";

const ACTIVE_BOUNDARY_SET = "MW-PARL-229";
const PAGE_SIZE = 100;

type ConstituencyPage = {
  constituencies: Array<{
    id: string;
    code?: string | null;
    name: string;
    slug: string;
    region: string;
    boundarySet: { code: string };
  }>;
};

export type RecentElection = {
  id: string;
  name: string;
  slug: string;
  year: number;
  type: string;
  boundarySetCode: string;
};

type ElectionPage = {
  elections: Array<{
    id: string;
    name: string;
    slug: string;
    year: number;
    type: string;
    boundarySet: { code: string };
  }>;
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

type ConstituencyProfileResponse = {
  current?: BackendConstituency | null;
  historic?: Pick<BackendConstituency, "id" | "slug"> | null;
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

type BackendElection = {
  id: string;
  name: string;
  year: number;
  type: string;
  boundarySet: { code: string };
};

type ElectionDirectoryResponse = {
  elections: BackendElection[];
};

type BackendElectionWithContests = BackendElection & {
  contests: Array<{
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
  }>;
};

type BackendElectionContestResponse = {
  election?: BackendElectionWithContests | null;
};

const CONSTITUENCIES_QUERY = `
  query ConstituencyBrowse($limit: Int!, $offset: Int!) {
    constituencies(
      filter: { boundarySetCode: "${ACTIVE_BOUNDARY_SET}", status: ACTIVE }
      pagination: { limit: $limit, offset: $offset }
    ) {
      id
      code
      name
      slug
      region
      boundarySet { code }
    }
  }
`;

const RECENT_ELECTIONS_QUERY = `
  query RecentElections {
    elections(pagination: { limit: 20, offset: 0 }) {
      id
      name
      slug
      year
      type
      boundarySet { code }
    }
  }
`;

const CONSTITUENCY_PROFILE_QUERY = `
  query ConstituencyFrontendProfile($slug: String!) {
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
    historic: constituency(slug: $slug, boundarySetCode: "MW-PARL-193") {
      id
      slug
    }
  }
`;

const ELECTION_DIRECTORY_QUERY = `
  query ElectionDirectory {
    elections(pagination: { limit: 100, offset: 0 }) {
      id
      name
      year
      type
      boundarySet { code }
    }
  }
`;

const CONSTITUENCY_ELECTION_CONTEST_QUERY = `
  query ConstituencyElectionContest($electionId: ID!, $constituencyId: ID!) {
    election(id: $electionId) {
      id
      name
      year
      type
      boundarySet { code }
      contests(filter: { constituencyId: $constituencyId }) {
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

export async function loadConstituencySummaries(
  endpoint: string,
): Promise<ConstituencySummary[]> {
  const constituencies: ConstituencySummary[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await graphqlRequest<ConstituencyPage>(
      endpoint,
      CONSTITUENCIES_QUERY,
      { limit: PAGE_SIZE, offset },
    );

    constituencies.push(
      ...page.constituencies.map((constituency) => ({
        id: constituency.id,
        slug: constituency.slug,
        code: constituency.code ?? undefined,
        name: constituency.name,
        region: formatEnumLabel(constituency.region),
        boundarySetCode: constituency.boundarySet.code,
      })),
    );

    if (page.constituencies.length < PAGE_SIZE) break;
  }

  return constituencies;
}

export async function loadRecentElections(
  endpoint: string,
): Promise<RecentElection[]> {
  const data = await graphqlRequest<ElectionPage>(endpoint, RECENT_ELECTIONS_QUERY);

  return data.elections
    .map((election) => ({
      id: election.id,
      name: election.name,
      slug: election.slug,
      year: election.year,
      type: formatEnumLabel(election.type),
      boundarySetCode: election.boundarySet.code,
    }))
    .sort((left, right) => right.year - left.year)
    .slice(0, 3);
}

export async function loadConstituencyProfile(
  endpoint: string,
  slug: string,
): Promise<ConstituencyProfile | null> {
  const profileData = await graphqlRequest<ConstituencyProfileResponse>(
    endpoint,
    CONSTITUENCY_PROFILE_QUERY,
    { slug },
  );
  const current = profileData.current;

  if (!current) return null;

  const electionDirectory = await graphqlRequest<ElectionDirectoryResponse>(
    endpoint,
    ELECTION_DIRECTORY_QUERY,
  );
  const constituencyBoundaryPairs = [
    { id: current.id, boundarySetCode: current.boundarySet.code },
    ...(profileData.historic
      ? [{ id: profileData.historic.id, boundarySetCode: "MW-PARL-193" }]
      : []),
  ].filter(
    (pair, index, list) =>
      list.findIndex((entry) => entry.id === pair.id) === index,
  );
  const contestQueries = constituencyBoundaryPairs.flatMap((pair) =>
    electionDirectory.elections
      .filter(
        (election) =>
          election.boundarySet.code === pair.boundarySetCode &&
          ["GENERAL", "PARLIAMENTARY", "BY_ELECTION"].includes(election.type),
      )
      .map((election) => ({
        electionId: election.id,
        constituencyId: pair.id,
      })),
  );
  const electionResponses = await mapWithConcurrency(
    contestQueries,
    2,
    (variables) =>
      graphqlRequest<BackendElectionContestResponse>(
          endpoint,
          CONSTITUENCY_ELECTION_CONTEST_QUERY,
          variables,
        ),
  );
  const parliamentaryResults = electionResponses
    .flatMap((response) =>
      response.election ? mapParliamentaryResults(response.election) : [],
    )
    .filter(
      (result, index, list) =>
        list.findIndex((entry) => entry.contestId === result.contestId) === index,
    )
    .sort((left, right) => left.electionYear - right.electionYear);

  return {
    id: current.id,
    slug: current.slug,
    code: current.code ?? undefined,
    name: current.name,
    region: formatEnumLabel(current.region),
    districtName:
      current.pollingCentres.find((centre) => centre.districtName)?.districtName ??
      undefined,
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
    sources: current.sources.map(mapSource),
  };
}

function mapParliamentaryResults(
  election: BackendElectionWithContests,
): ElectionResult[] {
  return election.contests
      .filter(
        (contest) =>
          contest.contestType === "PARLIAMENTARY" ||
          contest.office.code === "MEMBER_OF_PARLIAMENT",
      )
      .flatMap((contest): ElectionResult[] => {
        const candidates = mapCandidates(contest.results, contest.summary.validVotes);
        const winner =
          candidates.find((candidate) => candidate.isWinner) ?? candidates[0];

        if (!winner) return [];

        return [{
          contestId: contest.id,
          electionName: election.name,
          electionYear: election.year,
          electionType: mapElectionType(election.type),
          boundaryVersion:
            election.boundarySet.code === ACTIVE_BOUNDARY_SET
              ? "2022"
              : "pre-2022",
          boundarySetCode: election.boundarySet.code,
          winner,
          candidates,
          registeredVoters: contest.summary.registeredVoters ?? undefined,
          totalValidVotes: contest.summary.validVotes ?? undefined,
          spoiltVotes: contest.summary.rejectedVotes ?? undefined,
          turnoutPercentage: contest.summary.turnoutPercentage ?? undefined,
          sources: contest.sources.map(mapSource),
        }];
      });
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

async function mapWithConcurrency<TInput, TOutput>(
  inputs: TInput[],
  concurrency: number,
  mapper: (input: TInput) => Promise<TOutput>,
): Promise<TOutput[]> {
  const results = new Array<TOutput>(inputs.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < inputs.length) {
      const index = nextIndex++;
      const input = inputs[index];

      if (input !== undefined) results[index] = await mapper(input);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, inputs.length) }, () => worker()),
  );

  return results;
}

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
