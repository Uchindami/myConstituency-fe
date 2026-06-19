import { afterEach, describe, expect, test } from "bun:test";
import { loadConstituencyProfile } from "../src/lib/civic-api.server";
import { buildConstituencyFeatureCollection } from "../src/lib/map-geojson";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("constituency detail integration", () => {
  test("maps a slug profile, historic parliamentary results, and geography", async () => {
    const responses = [
      {
        data: {
          current: {
            id: "current-1",
            code: "101",
            name: "Lilongwe Msinja North",
            slug: "lilongwe-msinja-north",
            region: "CENTRAL",
            boundarySet: {
              code: "MW-PARL-229",
              name: "2022 Parliamentary Boundaries",
              constituencyCount: 229,
              wardCount: 509,
            },
            wards: [
              {
                id: "ward-1",
                code: "189",
                name: "Bunda",
                slug: "bunda",
                type: "WARD",
              },
            ],
            pollingCentres: [
              {
                id: "centre-1",
                name: "Bunda Centre",
                slug: "bunda-centre",
                wardCode: "189",
                wardName: "Bunda",
                districtName: "Lilongwe",
                region: "CENTRAL",
                location: { longitude: 33.5, latitude: -13.8 },
                sourceLabel: "MEC registration centres",
              },
            ],
            currentBoundary: {
              geometry: {
                type: "Polygon",
                coordinates: [
                  [
                    [33.4, -13.9],
                    [33.6, -13.9],
                    [33.6, -13.7],
                    [33.4, -13.9],
                  ],
                ],
              },
              centroid: { type: "Point", coordinates: [33.5, -13.8] },
              areaKm2: 125.4,
              sourceLabel: "MEC boundary",
            },
            latestVoterRegistration: {
              year: 2025,
              registeredVoters: 36273,
            },
            sources: [
              {
                title: "Constituency directory",
                publisher: "MEC",
                sourceType: "OFFICIAL_RECORD",
                reliability: "OFFICIAL",
                url: "https://example.test/directory",
              },
            ],
          },
          historic: {
            id: "historic-1",
            slug: "lilongwe-msinja-north",
          },
        },
      },
      {
        data: {
          elections: [
            {
              id: "election-2019",
              name: "2019 Tripartite Election",
              year: 2019,
              type: "GENERAL",
              boundarySet: { code: "MW-PARL-193" },
            },
          ],
        },
      },
      {
        data: {
          election: {
            id: "election-2019",
            name: "2019 Tripartite Election",
            year: 2019,
            type: "GENERAL",
            boundarySet: { code: "MW-PARL-193" },
            contests: [
              {
                id: "contest-2019",
                contestType: "PARLIAMENTARY",
                resultStatus: "FINAL",
                office: {
                  code: "MEMBER_OF_PARLIAMENT",
                  name: "Member of Parliament",
                  level: "CONSTITUENCY",
                },
                summary: {
                  registeredVoters: 40000,
                  totalVotesCast: 28217,
                  validVotes: 27606,
                  rejectedVotes: 611,
                  turnoutPercentage: 70.5,
                },
                results: [
                  {
                    id: "result-1",
                    votes: 10677,
                    rank: 1,
                    isWinner: true,
                    voteSharePercent: 38.68,
                    candidate: {
                      id: "candidate-1",
                      ballotName: "Bintony Kutsaira",
                      person: { fullName: "Bintony Kutsaira" },
                      party: {
                        name: "Democratic Progressive Party",
                        abbreviation: "DPP",
                        colorHex: "#1f4ba5",
                      },
                    },
                  },
                  {
                    id: "result-2",
                    votes: 8987,
                    rank: 2,
                    isWinner: false,
                    voteSharePercent: 32.55,
                    candidate: {
                      id: "candidate-2",
                      ballotName: null,
                      person: { fullName: "Vanwyk Mbubzi" },
                      party: {
                        name: "Independent",
                        abbreviation: "IND",
                        colorHex: null,
                      },
                    },
                  },
                ],
                sources: [],
              },
            ],
          },
        },
      },
    ];
    let requestIndex = 0;

    globalThis.fetch = async () =>
      new Response(JSON.stringify(responses[requestIndex++]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });

    const profile = await loadConstituencyProfile(
      "http://backend/graphql",
      "lilongwe-msinja-north",
    );

    expect(profile?.slug).toBe("lilongwe-msinja-north");
    expect(profile?.districtName).toBe("Lilongwe");
    expect(profile?.wards[0]?.name).toBe("Bunda");
    expect(profile?.registrationCentres[0]?.longitude).toBe(33.5);
    expect(profile?.currentBoundary?.geometry?.type).toBe("Polygon");
    expect(profile?.parliamentaryResults).toHaveLength(1);
    expect(profile?.parliamentaryResults[0]?.boundaryVersion).toBe("pre-2022");
    expect(profile?.parliamentaryResults[0]?.winner.party).toBe("DPP");
    expect(profile?.parliamentaryResults[0]?.candidates[1]?.name).toBe(
      "Vanwyk Mbubzi",
    );
    expect(requestIndex).toBe(3);
  });

  test("returns null without querying elections when the slug is absent", async () => {
    let requests = 0;
    globalThis.fetch = async () => {
      requests += 1;
      return new Response(
        JSON.stringify({ data: { current: null, historic: null } }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };

    const profile = await loadConstituencyProfile(
      "http://backend/graphql",
      "missing",
    );

    expect(profile).toBeNull();
    expect(requests).toBe(1);
  });

  test("builds a selected-boundary collection with centre points", () => {
    const collection = buildConstituencyFeatureCollection(
      {
        id: "current-1",
        name: "Lilongwe Msinja North",
        geometry: {
          type: "Polygon",
          coordinates: [[[33.4, -13.9]]],
        },
      },
      [
        {
          id: "centre-1",
          name: "Bunda Centre",
          slug: "bunda-centre",
          longitude: 33.5,
          latitude: -13.8,
          sourceLabel: "MEC",
        },
      ],
    );

    expect(collection.features).toHaveLength(2);
    expect(collection.features[0]?.properties.kind).toBe("constituency");
    expect(collection.features[1]?.geometry).toEqual({
      type: "Point",
      coordinates: [33.5, -13.8],
    });
  });
});
