import { graphqlRequest } from "@/lib/graphql.server";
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

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
