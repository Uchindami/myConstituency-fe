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
  confidence?: "official" | "cross-check" | "draft";
};

export type ElectionResult = {
  electionYear: number;
  electionType: ElectionType;
  boundaryVersion: BoundaryVersion;
  boundarySetCode: "MW-PARL-193" | "MW-PARL-229";
  constituencyCode?: string;
  winner: CandidateResult;
  candidates: CandidateResult[];
  registeredVoters?: number;
  totalValidVotes?: number;
  spoiltVotes?: number;
  localGovernment?: {
    wards: WardResult[];
  };
  sources?: DataSource[];
  sourceRecordIds?: string[];
};

export type VoterRegistrationSnapshot = {
  electionYear: number;
  boundaryVersion: BoundaryVersion;
  boundarySetCode: "MW-PARL-229";
  constituencyCode: string;
  registeredVoters: number;
  sources: DataSource[];
};

export type MockConstituency = {
  id: string;
  name: string;
  district: string;
  region: string;
  boundaryVersion: BoundaryVersion;
  boundarySetCode: "MW-PARL-229";
  constituencyCode?: string;
  wards: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  results: ElectionResult[];
  dominantPartyHistory: string[];
  voterRegistration2025?: VoterRegistrationSnapshot;
  sources?: DataSource[];
};

type SourceBackedCandidate = {
  id: string;
  name: string;
  party: string;
  votes: number;
  share: number;
  elected?: boolean;
};

const civicDataRepo = "C:/Users/manfr/Code/server-projects/malawi-civic-data";

const partyAbbr = (party: string): string => {
  if (party === "INDEPENDENT" || party === "IND") return "IND";
  if (party.startsWith("IND ")) return "IND";

  return party.toUpperCase();
};

const candidate = ({
  id,
  name,
  party,
  votes,
  share,
  elected = false,
}: SourceBackedCandidate): CandidateResult => ({
  candidateId: id,
  name,
  party: partyAbbr(party),
  votes,
  voteShare: share,
  imageUrl: null,
  isWinner: elected,
  sourceRecordId: id,
});

const source = (
  documentName: string,
  urlOrPath: string,
  extractedAt: string,
  pageNumber?: number,
): DataSource => ({
  name: "Malawi civic data repository",
  documentName,
  urlOrPath,
  extractedAt,
  pageNumber,
  confidence: "official",
  note: `Extracted from ${civicDataRepo}`,
});

const parliamentarySource = (year: number, pageNumber: number): DataSource => {
  if (year === 1999) {
    return source(
      "PPE-RESULTS-1999.pdf",
      "raw/pdfs/mec/1999-general/PPE-RESULTS-1999.pdf",
      "2026-06-08T07:16:54+00:00",
      pageNumber,
    );
  }

  if (year === 2004) {
    return source(
      "PARLIAMENTARY-SUMMARY-RESULTS-FOR-2004-ELECTIONS.pdf",
      "raw/pdfs/mec/2004-general/PARLIAMENTARY-SUMMARY-RESULTS-FOR-2004-ELECTIONS.pdf",
      "2026-06-05T09:29:54+00:00",
      pageNumber,
    );
  }

  if (year === 2009) {
    return source(
      "Parliamentary-Results-@29May09.pdf",
      "raw/pdfs/mec/2009-general/Parliamentary-Results-@29May09.pdf",
      "2026-06-08T08:35:57+00:00",
      pageNumber,
    );
  }

  if (year === 2014) {
    return source(
      "Parliament-results.pdf",
      "raw/pdfs/mec/2014-tripartite/Parliament-results.pdf",
      "2026-06-08T13:11:59+00:00",
      pageNumber,
    );
  }

  return source(
    "2019-Parliamentary-Results-By-Polling-Station.pdf",
    "raw/pdfs/mec/2019-tripartite/2019-Parliamentary-Results-By-Polling-Station.pdf",
    "2026-06-09T03:10:22+00:00",
    pageNumber,
  );
};

const voterRegistrationSource = (pageNumber: number): DataSource => ({
  ...source(
    "FINAL-2025-GENERAL-ELECTION-VOTER-REGISTRATION-STATISTICS-BY-CONSTITUENCY.pdf",
    "raw/pdfs/mec/2025-general/FINAL-2025-GENERAL-ELECTION-VOTER-REGISTRATION-STATISTICS-BY-CONSTITUENCY.pdf",
    "2026-06-09T12:09:48+00:00",
    pageNumber,
  ),
  url: "https://mec.org.mw/wp-content/uploads/2025/07/FINAL-2025-GENERAL-ELECTION-VOTER-REGISTRATION-STATISTICS-BY-CONSTITUENCY.pdf",
});

const result = (
  electionYear: number,
  constituencyCode: string,
  candidates: SourceBackedCandidate[],
  totals: {
    registeredVoters?: number;
    totalValidVotes: number;
    spoiltVotes: number;
    pageNumber: number;
    localGovernment?: ElectionResult["localGovernment"];
  },
): ElectionResult => {
  const candidateResults = candidates.map(candidate);
  const winner =
    candidateResults.find((entry) => entry.isWinner) ?? candidateResults[0];

  return {
    electionYear,
    electionType: electionYear >= 2014 ? "tripartite" : "general",
    boundaryVersion: "pre-2022",
    boundarySetCode: "MW-PARL-193",
    constituencyCode,
    winner,
    candidates: candidateResults,
    registeredVoters: totals.registeredVoters,
    totalValidVotes: totals.totalValidVotes,
    spoiltVotes: totals.spoiltVotes,
    localGovernment: totals.localGovernment,
    sources: [parliamentarySource(electionYear, totals.pageNumber)],
    sourceRecordIds: candidateResults.map((entry) => entry.candidateId),
  };
};

const ward = (
  wardId: string,
  wardName: string,
  pageNumber: number,
  candidates: SourceBackedCandidate[],
): WardResult => {
  const candidateResults = candidates.map(candidate);

  return {
    wardId,
    wardName,
    winner:
      candidateResults.find((entry) => entry.isWinner) ?? candidateResults[0],
    candidates: candidateResults,
  };
};

const registration2025 = (
  constituencyCode: string,
  registeredVoters: number,
  pageNumber: number,
): VoterRegistrationSnapshot => ({
  electionYear: 2025,
  boundaryVersion: "2022",
  boundarySetCode: "MW-PARL-229",
  constituencyCode,
  registeredVoters,
  sources: [voterRegistrationSource(pageNumber)],
});

export const MOCK_CONSTITUENCIES: MockConstituency[] = [
  {
    id: "lilongwe-msinja-north",
    name: "Lilongwe Msinja North",
    district: "Lilongwe",
    region: "Central Region",
    boundaryVersion: "2022",
    boundarySetCode: "MW-PARL-229",
    constituencyCode: "101",
    wards: ["Bunda", "Katope"],
    coordinates: {
      lat: -13.843,
      lng: 33.564,
    },
    dominantPartyHistory: ["MCP", "MCP", "MCP", "MCP", "DPP"],
    voterRegistration2025: registration2025("101", 36273, 5),
    sources: [
      source(
        "MEC ArcGIS Constituencies layer",
        "data/geo/constituencies.geojson",
        "2026-06-04T13:17:14+00:00",
      ),
    ],
    results: [
      result(
        1999,
        "089",
        [
          {
            id: "1999-general:parliamentary:089:p49:l4",
            name: "B.S.B. Kutsaira",
            party: "MCP",
            votes: 21237,
            share: 84.82,
            elected: true,
          },
          {
            id: "1999-general:parliamentary:089:p49:l3",
            name: "K.T. Chidamkana",
            party: "UDF",
            votes: 3802,
            share: 15.18,
          },
        ],
        {
          registeredVoters: 27212,
          totalValidVotes: 25039,
          spoiltVotes: 1292,
          pageNumber: 49,
        },
      ),
      result(
        2004,
        "089",
        [
          {
            id: "2004-general:parliamentary:089:p54:l22",
            name: "Bintony Savings Beinati Kutsaira",
            party: "MCP",
            votes: 15700,
            share: 86.43,
            elected: true,
          },
          {
            id: "2004-general:parliamentary:089:p54:l23",
            name: "Ezra Sandaramu Mzingwa",
            party: "UDF",
            votes: 1888,
            share: 10.39,
          },
          {
            id: "2004-general:parliamentary:089:p54:l21",
            name: "Leftenos Omigo Chigamula",
            party: "NCD",
            votes: 577,
            share: 3.18,
          },
        ],
        {
          registeredVoters: 40037,
          totalValidVotes: 18165,
          spoiltVotes: 1113,
          pageNumber: 54,
        },
      ),
      result(
        2009,
        "089",
        [
          {
            id: "2009-general:parliamentary:089:p37:r30",
            name: "Chalera Peter Stanley Patisi",
            party: "MCP",
            votes: 12839,
            share: 48.25,
            elected: true,
          },
          {
            id: "2009-general:parliamentary:089:p37:r31",
            name: "Kutsaira Bintony Savings B",
            party: "DPP",
            votes: 12235,
            share: 45.98,
          },
          {
            id: "2009-general:parliamentary:089:p37:r32",
            name: "Sitambo Madalo",
            party: "UDF",
            votes: 1537,
            share: 5.78,
          },
        ],
        {
          registeredVoters: 40318,
          totalValidVotes: 26611,
          spoiltVotes: 973,
          pageNumber: 37,
        },
      ),
      result(
        2014,
        "089",
        [
          {
            id: "2014-tripartite:parliamentary:089:p27:r32",
            name: "Patisi Stanley Peter Chalera",
            party: "MCP",
            votes: 10030,
            share: 35.52,
            elected: true,
          },
          {
            id: "2014-tripartite:parliamentary:089:p27:r37",
            name: "Dorothy Chrissie Sandikonda Mazengera",
            party: "IND",
            votes: 4892,
            share: 17.32,
          },
          {
            id: "2014-tripartite:parliamentary:089:p27:r33",
            name: "Emma Alinafe Chamveka",
            party: "DPP",
            votes: 4006,
            share: 14.19,
          },
          {
            id: "2014-tripartite:parliamentary:089:p27:r36",
            name: "Edgar Chipalanjira",
            party: "PP",
            votes: 3846,
            share: 13.62,
          },
          {
            id: "2014-tripartite:parliamentary:089:p27:r34",
            name: "Paul Simbakale Chaphedwa",
            party: "NASAF",
            votes: 2535,
            share: 8.98,
          },
        ],
        {
          registeredVoters: 47094,
          totalValidVotes: 28237,
          spoiltVotes: 429,
          pageNumber: 27,
          localGovernment: {
            wards: [
              ward("189", "Bunda", 45, [
                {
                  id: "2014-tripartite:local-government:189:p45:l32",
                  name: "Luciano Augustino Manyika Botoman",
                  party: "MCP",
                  votes: 4894,
                  share: 45.62,
                  elected: true,
                },
                {
                  id: "2014-tripartite:local-government:189:p45:l35",
                  name: "John Wiscot Majamanda",
                  party: "DPP",
                  votes: 3043,
                  share: 28.37,
                },
                {
                  id: "2014-tripartite:local-government:189:p45:l33",
                  name: "Damison Greshan Butawo",
                  party: "PP",
                  votes: 1269,
                  share: 11.83,
                },
              ]),
              ward("190", "Katope", 45, [
                {
                  id: "2014-tripartite:local-government:190:p45:l46",
                  name: "Moses F. Chidzungu Gama",
                  party: "MCP",
                  votes: 8631,
                  share: 56.4,
                  elected: true,
                },
                {
                  id: "2014-tripartite:local-government:190:p45:l50",
                  name: "Elida Unyolo",
                  party: "DPP",
                  votes: 1934,
                  share: 12.64,
                },
                {
                  id: "2014-tripartite:local-government:190:p45:l48",
                  name: "William Kunkeyani Njolo",
                  party: "IND",
                  votes: 1705,
                  share: 11.14,
                },
              ]),
            ],
          },
        },
      ),
      result(
        2019,
        "089",
        [
          {
            id: "2019-tripartite:parliamentary:089:r615",
            name: "Bintony Kutsaira",
            party: "DPP",
            votes: 10677,
            share: 38.68,
            elected: true,
          },
          {
            id: "2019-tripartite:parliamentary:089:r619",
            name: "Prof Vanwyk Khobidi Mbubzi",
            party: "IND",
            votes: 8987,
            share: 32.55,
          },
          {
            id: "2019-tripartite:parliamentary:089:r618",
            name: "Peter Stanley Patisi Chalera",
            party: "MCP",
            votes: 6739,
            share: 24.41,
          },
          {
            id: "2019-tripartite:parliamentary:089:r616",
            name: "Dorothy Mazengera",
            party: "UTM",
            votes: 716,
            share: 2.59,
          },
          {
            id: "2019-tripartite:parliamentary:089:r617",
            name: "Madalo Morgen Stambo",
            party: "UDF",
            votes: 487,
            share: 1.76,
          },
        ],
        {
          totalValidVotes: 27606,
          spoiltVotes: 611,
          pageNumber: 645,
        },
      ),
    ],
  },
  {
    id: "blantyre-south-west",
    name: "Blantyre South West",
    district: "Blantyre",
    region: "Southern Region",
    boundaryVersion: "2022",
    boundarySetCode: "MW-PARL-229",
    constituencyCode: "174",
    wards: ["Mpemba", "Soche"],
    coordinates: {
      lat: -15.835,
      lng: 35.024,
    },
    dominantPartyHistory: ["DPP"],
    voterRegistration2025: registration2025("174", 26772, 8),
    sources: [
      source(
        "MEC ArcGIS Constituencies layer",
        "data/geo/constituencies.geojson",
        "2026-06-04T13:17:14+00:00",
      ),
    ],
    results: [
      result(
        2019,
        "148",
        [
          {
            id: "2019-tripartite:parliamentary:148:r1083",
            name: "Kennedy Pemba Kachingwe",
            party: "DPP",
            votes: 9388,
            share: 42.83,
            elected: true,
          },
          {
            id: "2019-tripartite:parliamentary:148:r1081",
            name: "Elliot Mankhamba-Phiri",
            party: "IND",
            votes: 5899,
            share: 26.91,
          },
          {
            id: "2019-tripartite:parliamentary:148:r1079",
            name: "Bartholomew Henderson",
            party: "IND",
            votes: 3475,
            share: 15.85,
          },
          {
            id: "2019-tripartite:parliamentary:148:r1085",
            name: "Richard Tedwillie Makondi",
            party: "UTM",
            votes: 2149,
            share: 9.8,
          },
          {
            id: "2019-tripartite:parliamentary:148:r1082",
            name: "Flony Maliro-Magombo",
            party: "MCP",
            votes: 666,
            share: 3.04,
          },
        ],
        {
          totalValidVotes: 21919,
          spoiltVotes: 700,
          pageNumber: 1049,
          localGovernment: {
            wards: [
              ward("352", "Mpemba", 83, [
                {
                  id: "2014-tripartite:local-government:352:p83:l31",
                  name: "Hector Kamiza",
                  party: "DPP",
                  votes: 6393,
                  share: 59.36,
                  elected: true,
                },
                {
                  id: "2014-tripartite:local-government:352:p83:l33",
                  name: "James Shushy Zulu",
                  party: "IND",
                  votes: 1951,
                  share: 18.12,
                },
                {
                  id: "2014-tripartite:local-government:352:p83:l30",
                  name: "Rexford Chisema",
                  party: "PP",
                  votes: 858,
                  share: 7.97,
                },
              ]),
              ward("353", "Soche", 83, [
                {
                  id: "2014-tripartite:local-government:353:p83:l43",
                  name: "Jeremiah Jumbe",
                  party: "IND",
                  votes: 3779,
                  share: 27.92,
                  elected: true,
                },
                {
                  id: "2014-tripartite:local-government:353:p83:l48",
                  name: "Charles Saidi",
                  party: "DPP",
                  votes: 2608,
                  share: 19.27,
                },
                {
                  id: "2014-tripartite:local-government:353:p83:l44",
                  name: "Kettie Minikwa Mkandawire",
                  party: "IND",
                  votes: 2340,
                  share: 17.29,
                },
              ]),
            ],
          },
        },
      ),
    ],
  },
  {
    id: "mzimba-north-east",
    name: "Mzimba North East",
    district: "Mzimba",
    region: "Northern Region",
    boundaryVersion: "2022",
    boundarySetCode: "MW-PARL-229",
    constituencyCode: "019",
    wards: ["Njuyu", "Ekwendeni"],
    coordinates: {
      lat: -11.894,
      lng: 33.604,
    },
    dominantPartyHistory: ["AFORD", "MGODE", "DPP", "IND", "MCP"],
    voterRegistration2025: registration2025("019", 32996, 2),
    sources: [
      source(
        "MEC ArcGIS Constituencies layer",
        "data/geo/constituencies.geojson",
        "2026-06-04T13:17:14+00:00",
      ),
    ],
    results: [
      result(
        1999,
        "024",
        [
          {
            id: "1999-general:parliamentary:024:p14:l3",
            name: "B.H. Kawonga",
            party: "AFORD",
            votes: 7259,
            share: 61.32,
            elected: true,
          },
          {
            id: "1999-general:parliamentary:024:p14:l4",
            name: "J.J. Lungu",
            party: "MCP",
            votes: 3459,
            share: 29.22,
          },
          {
            id: "1999-general:parliamentary:024:p14:l5",
            name: "S.P. Mazunda",
            party: "UDF",
            votes: 757,
            share: 6.39,
          },
          {
            id: "1999-general:parliamentary:024:p14:l6",
            name: "N. Chavula",
            party: "MDP",
            votes: 363,
            share: 3.07,
          },
        ],
        {
          registeredVoters: 25358,
          totalValidVotes: 11838,
          spoiltVotes: 223,
          pageNumber: 14,
        },
      ),
      result(
        2009,
        "024",
        [
          {
            id: "2009-general:parliamentary:024:p11:r21",
            name: "Hara Gotani Catherine",
            party: "DPP",
            votes: 16615,
            share: 64.71,
            elected: true,
          },
          {
            id: "2009-general:parliamentary:024:p11:r17",
            name: "Chavula Serman Wadilika",
            party: "IND",
            votes: 3935,
            share: 15.33,
          },
          {
            id: "2009-general:parliamentary:024:p11:r25",
            name: "Mhone Denis Joshua",
            party: "IND",
            votes: 2641,
            share: 10.29,
          },
          {
            id: "2009-general:parliamentary:024:p11:r23",
            name: "Mazunda Victoria Martha",
            party: "UDF",
            votes: 691,
            share: 2.69,
          },
          {
            id: "2009-general:parliamentary:024:p11:r22",
            name: "Kaunda James Chatonda Patrick",
            party: "MCP",
            votes: 467,
            share: 1.82,
          },
        ],
        {
          registeredVoters: 32487,
          totalValidVotes: 25676,
          spoiltVotes: 588,
          pageNumber: 11,
        },
      ),
      result(
        2014,
        "024",
        [
          {
            id: "2014-tripartite:parliamentary:024:p7:r46",
            name: "Olipa Myaba Chiluba",
            party: "IND",
            votes: 15969,
            share: 48.69,
            elected: true,
          },
          {
            id: "2014-tripartite:parliamentary:024:p7:r48",
            name: "Catherine Gotani Hara",
            party: "PP",
            votes: 11836,
            share: 36.09,
          },
          {
            id: "2014-tripartite:parliamentary:024:p8:r5",
            name: "Edgar Tembo",
            party: "UP",
            votes: 1320,
            share: 4.02,
          },
          {
            id: "2014-tripartite:parliamentary:024:p8:r3",
            name: "Revival Baxter Mazunda",
            party: "DPP",
            votes: 953,
            share: 2.91,
          },
          {
            id: "2014-tripartite:parliamentary:024:p8:r1",
            name: "James Chatonda Kaunda",
            party: "MCP",
            votes: 746,
            share: 2.27,
          },
        ],
        {
          registeredVoters: 41611,
          totalValidVotes: 32798,
          spoiltVotes: 133,
          pageNumber: 7,
          localGovernment: {
            wards: [
              ward("060", "Njuyu", 15, [
                {
                  id: "2014-tripartite:local-government:060:p15:l23",
                  name: "Alick Lungu",
                  party: "PP",
                  votes: 3903,
                  share: 42.76,
                  elected: true,
                },
                {
                  id: "2014-tripartite:local-government:060:p15:l21",
                  name: "Edward Jacob Kaunda",
                  party: "IND",
                  votes: 2335,
                  share: 25.58,
                },
                {
                  id: "2014-tripartite:local-government:060:p15:l27",
                  name: "Sinya James Yiwombe",
                  party: "DPP",
                  votes: 928,
                  share: 10.17,
                },
              ]),
              ward("061", "Ekwendeni", 15, [
                {
                  id: "2014-tripartite:local-government:061:p15:l37",
                  name: "Medson Lungu",
                  party: "PP",
                  votes: 10849,
                  share: 46.92,
                  elected: true,
                },
                {
                  id: "2014-tripartite:local-government:061:p15:l39",
                  name: "Manfred Phiri",
                  party: "MCP",
                  votes: 3216,
                  share: 13.91,
                },
                {
                  id: "2014-tripartite:local-government:061:p15:l38",
                  name: "Peter P.C. Mkandawire",
                  party: "AFORD",
                  votes: 2192,
                  share: 9.48,
                },
              ]),
            ],
          },
        },
      ),
      result(
        2019,
        "024",
        [
          {
            id: "2019-tripartite:parliamentary:024:r150",
            name: "Catherine Gotani Hara",
            party: "MCP",
            votes: 9529,
            share: 32.18,
            elected: true,
          },
          {
            id: "2019-tripartite:parliamentary:024:r151",
            name: "Edgar Tembo",
            party: "DPP",
            votes: 8101,
            share: 27.36,
          },
          {
            id: "2019-tripartite:parliamentary:024:r156",
            name: "Olipa Myaba Chiluba",
            party: "UTM",
            votes: 5688,
            share: 19.21,
          },
          {
            id: "2019-tripartite:parliamentary:024:r153",
            name: "Kamuzu Walter Chibambo",
            party: "PETRA",
            votes: 5320,
            share: 17.97,
          },
          {
            id: "2019-tripartite:parliamentary:024:r154",
            name: "Kelvin Inkosana Sato",
            party: "IND",
            votes: 488,
            share: 1.65,
          },
        ],
        {
          totalValidVotes: 29609,
          spoiltVotes: 344,
          pageNumber: 129,
        },
      ),
    ],
  },
];
