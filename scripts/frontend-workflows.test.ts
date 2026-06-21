import { afterEach, describe, expect, test } from "bun:test";
import {
  loadConstituencyDirectory,
  loadLandingData,
} from "../src/lib/civic-api.server";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("bounded frontend workflows", () => {
  test("loads the landing directory count and elections in one operation", async () => {
    const requests: Array<{
      query: string;
      variables?: Record<string, unknown>;
    }> = [];
    globalThis.fetch = async (_, init) => {
      requests.push(JSON.parse(String(init?.body)));
      return Response.json({
        data: {
          constituencyDirectory: {
            totalCount: 229,
            items: [directoryItem("lilongwe-msinja-north")],
          },
          elections: [
            {
              id: "election-2025",
              name: "2025 General Election",
              slug: "2025-general-election",
              year: 2025,
              type: "GENERAL",
              boundarySet: { code: "MW-PARL-229" },
            },
          ],
        },
      });
    };

    const landing = await loadLandingData("http://backend/graphql");

    expect(requests).toHaveLength(1);
    expect(requests[0]?.query).toContain("query FrontendLanding");
    expect(landing.totalCount).toBe(229);
    expect(landing.constituencies).toHaveLength(1);
    expect(landing.recentElections[0]?.type).toBe("General");
  });

  test("sends search and pagination to one directory operation", async () => {
    const requests: Array<{
      query: string;
      variables: Record<string, unknown>;
    }> = [];
    globalThis.fetch = async (_, init) => {
      requests.push(JSON.parse(String(init?.body)));
      return Response.json({
        data: {
          constituencyDirectory: {
            totalCount: 31,
            items: [directoryItem("lilongwe-city-centre")],
          },
        },
      });
    };

    const directory = await loadConstituencyDirectory(
      "http://backend/graphql",
      { query: " lilongwe ", limit: 50, offset: 50 },
    );

    expect(requests).toHaveLength(1);
    expect(requests[0]?.query).toContain("query FrontendDirectory");
    expect(requests[0]?.variables).toEqual({
      search: "lilongwe",
      limit: 50,
      offset: 50,
    });
    expect(directory.totalCount).toBe(31);
    expect(directory.offset).toBe(50);
  });
});

function directoryItem(slug: string) {
  return {
    id: slug,
    code: "101",
    name: "Lilongwe Msinja North",
    slug,
    region: "CENTRAL",
    boundarySet: { code: "MW-PARL-229" },
  };
}
