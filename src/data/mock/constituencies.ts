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
  note?: string;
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

const mockSource = (year: number): DataSource => ({
  name: "MVP mock data",
  accessedAt: "2026-06-13",
  note: `Draft ${year} constituency-level record shaped for UI development.`,
  confidence: "draft",
});

const candidate = (
  candidateId: string,
  name: string,
  party: string,
  votes: number,
  voteShare: number,
  isWinner = false,
): CandidateResult => ({
  candidateId,
  name,
  party,
  votes,
  voteShare,
  imageUrl: null,
  isWinner,
});

const result = (
  electionYear: number,
  electionType: ElectionType,
  boundaryVersion: BoundaryVersion,
  candidates: CandidateResult[],
  extras: Pick<
    ElectionResult,
    "registeredVoters" | "totalValidVotes" | "spoiltVotes" | "localGovernment"
  > = {},
): ElectionResult => {
  const winner = candidates.find((entry) => entry.isWinner) ?? candidates[0];

  return {
    electionYear,
    electionType,
    boundaryVersion,
    winner,
    candidates,
    sources: [mockSource(electionYear)],
    ...extras,
  };
};

const ward = (
  wardId: string,
  wardName: string,
  candidates: CandidateResult[],
): WardResult => ({
  wardId,
  wardName,
  winner: candidates.find((entry) => entry.isWinner) ?? candidates[0],
  candidates,
});

export const MOCK_CONSTITUENCIES: MockConstituency[] = [
  {
    id: "lilongwe-msinja-north",
    name: "Lilongwe Msinja North",
    district: "Lilongwe",
    region: "Central Region",
    boundaryVersion: "2022",
    wards: ["Msinja", "Chiseka", "Mkwinda"],
    coordinates: {
      lat: -13.843,
      lng: 33.564,
    },
    dominantPartyHistory: ["MCP", "MCP", "MCP", "MCP", "MCP"],
    results: [
      result(
        2009,
        "general",
        "pre-2022",
        [
          candidate(
            "lm-north-2009-mcp",
            "Grace Chimbalanga",
            "MCP",
            18640,
            54.2,
            true,
          ),
          candidate("lm-north-2009-dpp", "Peter Mbewe", "DPP", 11210, 32.6),
          candidate("lm-north-2009-ind", "Lyness Banda", "IND", 4540, 13.2),
        ],
        {
          registeredVoters: 58400,
          totalValidVotes: 34390,
          spoiltVotes: 612,
        },
      ),
      result(
        2014,
        "tripartite",
        "pre-2022",
        [
          candidate(
            "lm-north-2014-mcp",
            "Grace Chimbalanga",
            "MCP",
            23110,
            57.8,
            true,
          ),
          candidate("lm-north-2014-dpp", "Daniel Chiwanda", "DPP", 10940, 27.4),
          candidate("lm-north-2014-pp", "Alinafe Phiri", "PP", 5920, 14.8),
        ],
        {
          registeredVoters: 62400,
          totalValidVotes: 39970,
          spoiltVotes: 744,
          localGovernment: {
            wards: [
              ward("msinja-2014", "Msinja Ward", [
                candidate(
                  "msinja-2014-mcp",
                  "Rhoda Kachale",
                  "MCP",
                  5220,
                  61.1,
                  true,
                ),
                candidate(
                  "msinja-2014-dpp",
                  "Moses Kamanga",
                  "DPP",
                  2140,
                  25.1,
                ),
                candidate("msinja-2014-pp", "Edda Mvula", "PP", 1180, 13.8),
              ]),
              ward("chiseka-2014", "Chiseka Ward", [
                candidate(
                  "chiseka-2014-mcp",
                  "Benson Jere",
                  "MCP",
                  4820,
                  55.9,
                  true,
                ),
                candidate(
                  "chiseka-2014-dpp",
                  "Mercy Chande",
                  "DPP",
                  2510,
                  29.1,
                ),
                candidate(
                  "chiseka-2014-ind",
                  "Austin Kaliyati",
                  "IND",
                  1290,
                  15,
                ),
              ]),
            ],
          },
        },
      ),
      result(
        2019,
        "tripartite",
        "pre-2022",
        [
          candidate(
            "lm-north-2019-mcp",
            "Tadala Chirwa",
            "MCP",
            28340,
            63.5,
            true,
          ),
          candidate("lm-north-2019-dpp", "Daniel Chiwanda", "DPP", 9540, 21.4),
          candidate("lm-north-2019-utm", "Madalitso Jamu", "UTM", 6740, 15.1),
        ],
        {
          registeredVoters: 70120,
          totalValidVotes: 44620,
          spoiltVotes: 830,
          localGovernment: {
            wards: [
              ward("msinja-2019", "Msinja Ward", [
                candidate(
                  "msinja-2019-mcp",
                  "Rhoda Kachale",
                  "MCP",
                  6410,
                  66.8,
                  true,
                ),
                candidate(
                  "msinja-2019-utm",
                  "Tiwonge Mwale",
                  "UTM",
                  1780,
                  18.5,
                ),
                candidate(
                  "msinja-2019-dpp",
                  "Moses Kamanga",
                  "DPP",
                  1410,
                  14.7,
                ),
              ]),
              ward("mkwinda-2019", "Mkwinda Ward", [
                candidate(
                  "mkwinda-2019-mcp",
                  "Evance Banda",
                  "MCP",
                  5890,
                  60.7,
                  true,
                ),
                candidate(
                  "mkwinda-2019-dpp",
                  "Agnes Chapola",
                  "DPP",
                  2360,
                  24.3,
                ),
                candidate("mkwinda-2019-utm", "Foster Jiya", "UTM", 1450, 15),
              ]),
            ],
          },
        },
      ),
      result(
        2025,
        "tripartite",
        "2022",
        [
          candidate(
            "lm-north-2025-mcp",
            "Tadala Chirwa",
            "MCP",
            32180,
            59.6,
            true,
          ),
          candidate("lm-north-2025-dpp", "Mary Mithi", "DPP", 13110, 24.3),
          candidate("lm-north-2025-utm", "Madalitso Jamu", "UTM", 8690, 16.1),
        ],
        {
          registeredVoters: 81200,
          totalValidVotes: 53980,
          spoiltVotes: 902,
          localGovernment: {
            wards: [
              ward("msinja-2025", "Msinja Ward", [
                candidate(
                  "msinja-2025-mcp",
                  "Rhoda Kachale",
                  "MCP",
                  7010,
                  62.4,
                  true,
                ),
                candidate(
                  "msinja-2025-dpp",
                  "Dorothy Mkandawire",
                  "DPP",
                  2580,
                  23,
                ),
                candidate(
                  "msinja-2025-utm",
                  "Tiwonge Mwale",
                  "UTM",
                  1640,
                  14.6,
                ),
              ]),
              ward("chiseka-2025", "Chiseka Ward", [
                candidate(
                  "chiseka-2025-mcp",
                  "Benson Jere",
                  "MCP",
                  6260,
                  57.8,
                  true,
                ),
                candidate(
                  "chiseka-2025-dpp",
                  "Mercy Chande",
                  "DPP",
                  3020,
                  27.9,
                ),
                candidate(
                  "chiseka-2025-ind",
                  "Austin Kaliyati",
                  "IND",
                  1550,
                  14.3,
                ),
              ]),
            ],
          },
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
    wards: ["Nkolokoti", "Machinjiri", "Soche"],
    coordinates: {
      lat: -15.835,
      lng: 35.024,
    },
    dominantPartyHistory: ["UDF", "DPP", "DPP", "MCP", "DPP"],
    results: [
      result(
        2009,
        "general",
        "pre-2022",
        [
          candidate(
            "bsw-2009-dpp",
            "Vincent Nthenda",
            "DPP",
            16450,
            48.9,
            true,
          ),
          candidate("bsw-2009-udf", "Harriet Mussa", "UDF", 12120, 36),
          candidate("bsw-2009-mcp", "James Kachere", "MCP", 5080, 15.1),
        ],
        {
          registeredVoters: 55200,
          totalValidVotes: 33650,
          spoiltVotes: 690,
        },
      ),
      result(
        2014,
        "tripartite",
        "pre-2022",
        [
          candidate(
            "bsw-2014-dpp",
            "Vincent Nthenda",
            "DPP",
            18120,
            43.7,
            true,
          ),
          candidate("bsw-2014-mcp", "James Kachere", "MCP", 13710, 33.1),
          candidate("bsw-2014-udf", "Harriet Mussa", "UDF", 9620, 23.2),
        ],
        {
          registeredVoters: 64200,
          totalValidVotes: 41450,
          spoiltVotes: 810,
          localGovernment: {
            wards: [
              ward("nkolokoti-2014", "Nkolokoti Ward", [
                candidate(
                  "nkolokoti-2014-dpp",
                  "Blessings Lungu",
                  "DPP",
                  4280,
                  45.2,
                  true,
                ),
                candidate(
                  "nkolokoti-2014-mcp",
                  "Loveness Ngoma",
                  "MCP",
                  3170,
                  33.5,
                ),
                candidate(
                  "nkolokoti-2014-udf",
                  "George Selemani",
                  "UDF",
                  2010,
                  21.3,
                ),
              ]),
              ward("machinjiri-2014", "Machinjiri Ward", [
                candidate(
                  "machinjiri-2014-udf",
                  "Chifundo Osman",
                  "UDF",
                  3760,
                  39.5,
                  true,
                ),
                candidate(
                  "machinjiri-2014-dpp",
                  "Yamikani Matola",
                  "DPP",
                  3490,
                  36.7,
                ),
                candidate(
                  "machinjiri-2014-mcp",
                  "Alice Jumbe",
                  "MCP",
                  2260,
                  23.8,
                ),
              ]),
            ],
          },
        },
      ),
      result(
        2019,
        "tripartite",
        "pre-2022",
        [
          candidate("bsw-2019-mcp", "James Kachere", "MCP", 20680, 45.1, true),
          candidate("bsw-2019-dpp", "Vincent Nthenda", "DPP", 19220, 41.9),
          candidate("bsw-2019-utm", "Rita Kambalame", "UTM", 5960, 13),
        ],
        {
          registeredVoters: 72300,
          totalValidVotes: 45860,
          spoiltVotes: 940,
          localGovernment: {
            wards: [
              ward("nkolokoti-2019", "Nkolokoti Ward", [
                candidate(
                  "nkolokoti-2019-mcp",
                  "Loveness Ngoma",
                  "MCP",
                  4930,
                  47.1,
                  true,
                ),
                candidate(
                  "nkolokoti-2019-dpp",
                  "Blessings Lungu",
                  "DPP",
                  4120,
                  39.4,
                ),
                candidate(
                  "nkolokoti-2019-utm",
                  "Theresa Luwani",
                  "UTM",
                  1410,
                  13.5,
                ),
              ]),
              ward("soche-2019", "Soche Ward", [
                candidate(
                  "soche-2019-dpp",
                  "Kingsley Ganiza",
                  "DPP",
                  4470,
                  43.8,
                  true,
                ),
                candidate("soche-2019-mcp", "Esther Khonje", "MCP", 4250, 41.6),
                candidate(
                  "soche-2019-utm",
                  "Rita Kambalame",
                  "UTM",
                  1490,
                  14.6,
                ),
              ]),
            ],
          },
        },
      ),
      result(
        2025,
        "tripartite",
        "2022",
        [
          candidate(
            "bsw-2025-dpp",
            "Memory Chaponda",
            "DPP",
            24720,
            46.4,
            true,
          ),
          candidate("bsw-2025-mcp", "James Kachere", "MCP", 22280, 41.8),
          candidate("bsw-2025-utm", "Rita Kambalame", "UTM", 6280, 11.8),
        ],
        {
          registeredVoters: 81100,
          totalValidVotes: 53280,
          spoiltVotes: 1010,
          localGovernment: {
            wards: [
              ward("nkolokoti-2025", "Nkolokoti Ward", [
                candidate(
                  "nkolokoti-2025-dpp",
                  "Blessings Lungu",
                  "DPP",
                  5220,
                  45.9,
                  true,
                ),
                candidate(
                  "nkolokoti-2025-mcp",
                  "Loveness Ngoma",
                  "MCP",
                  4890,
                  43,
                ),
                candidate(
                  "nkolokoti-2025-utm",
                  "Theresa Luwani",
                  "UTM",
                  1260,
                  11.1,
                ),
              ]),
              ward("machinjiri-2025", "Machinjiri Ward", [
                candidate(
                  "machinjiri-2025-dpp",
                  "Yamikani Matola",
                  "DPP",
                  5010,
                  44.2,
                  true,
                ),
                candidate(
                  "machinjiri-2025-mcp",
                  "Alice Jumbe",
                  "MCP",
                  4630,
                  40.8,
                ),
                candidate(
                  "machinjiri-2025-udf",
                  "Chifundo Osman",
                  "UDF",
                  1700,
                  15,
                ),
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
    wards: ["Ekwendeni", "Emfeni", "Kaphuta"],
    coordinates: {
      lat: -11.894,
      lng: 33.604,
    },
    dominantPartyHistory: ["AFORD", "DPP", "PP", "UTM", "MCP"],
    results: [
      result(
        2009,
        "general",
        "pre-2022",
        [
          candidate(
            "mne-2009-aford",
            "Yona Mzumara",
            "AFORD",
            13440,
            42.7,
            true,
          ),
          candidate("mne-2009-dpp", "Beatrice Chirwa", "DPP", 11290, 35.9),
          candidate("mne-2009-mcp", "John Simwaka", "MCP", 6740, 21.4),
        ],
        {
          registeredVoters: 48900,
          totalValidVotes: 31470,
          spoiltVotes: 520,
        },
      ),
      result(
        2014,
        "tripartite",
        "pre-2022",
        [
          candidate("mne-2014-pp", "Lillian Nyirenda", "PP", 15180, 39.4, true),
          candidate("mne-2014-dpp", "Beatrice Chirwa", "DPP", 12340, 32),
          candidate("mne-2014-aford", "Yona Mzumara", "AFORD", 11030, 28.6),
        ],
        {
          registeredVoters: 57300,
          totalValidVotes: 38550,
          spoiltVotes: 680,
          localGovernment: {
            wards: [
              ward("ekwendeni-2014", "Ekwendeni Ward", [
                candidate(
                  "ekwendeni-2014-pp",
                  "Grace Nyasulu",
                  "PP",
                  3710,
                  38.8,
                  true,
                ),
                candidate(
                  "ekwendeni-2014-aford",
                  "Robert Mkandawire",
                  "AFORD",
                  3110,
                  32.5,
                ),
                candidate(
                  "ekwendeni-2014-dpp",
                  "Memory Phiri",
                  "DPP",
                  2740,
                  28.7,
                ),
              ]),
              ward("emfeni-2014", "Emfeni Ward", [
                candidate(
                  "emfeni-2014-aford",
                  "Sunganani Mwafulirwa",
                  "AFORD",
                  3380,
                  36.6,
                  true,
                ),
                candidate("emfeni-2014-pp", "Enala Banda", "PP", 3210, 34.7),
                candidate(
                  "emfeni-2014-dpp",
                  "Willard Nyirenda",
                  "DPP",
                  2650,
                  28.7,
                ),
              ]),
            ],
          },
        },
      ),
      result(
        2019,
        "tripartite",
        "pre-2022",
        [
          candidate(
            "mne-2019-utm",
            "Patrick Kanyika",
            "UTM",
            17660,
            43.6,
            true,
          ),
          candidate("mne-2019-mcp", "John Simwaka", "MCP", 13540, 33.4),
          candidate("mne-2019-dpp", "Beatrice Chirwa", "DPP", 9310, 23),
        ],
        {
          registeredVoters: 65400,
          totalValidVotes: 40510,
          spoiltVotes: 730,
          localGovernment: {
            wards: [
              ward("ekwendeni-2019", "Ekwendeni Ward", [
                candidate(
                  "ekwendeni-2019-utm",
                  "Violet Kanyika",
                  "UTM",
                  4260,
                  42.4,
                  true,
                ),
                candidate(
                  "ekwendeni-2019-mcp",
                  "Grace Nyasulu",
                  "MCP",
                  3620,
                  36,
                ),
                candidate(
                  "ekwendeni-2019-dpp",
                  "Memory Phiri",
                  "DPP",
                  2170,
                  21.6,
                ),
              ]),
              ward("kaphuta-2019", "Kaphuta Ward", [
                candidate(
                  "kaphuta-2019-mcp",
                  "Ellen Jere",
                  "MCP",
                  3910,
                  39.8,
                  true,
                ),
                candidate(
                  "kaphuta-2019-utm",
                  "Joseph Mvula",
                  "UTM",
                  3820,
                  38.9,
                ),
                candidate(
                  "kaphuta-2019-aford",
                  "Wiza Nyasulu",
                  "AFORD",
                  2090,
                  21.3,
                ),
              ]),
            ],
          },
        },
      ),
      result(
        2025,
        "tripartite",
        "2022",
        [
          candidate("mne-2025-mcp", "John Simwaka", "MCP", 19820, 42.5, true),
          candidate("mne-2025-utm", "Patrick Kanyika", "UTM", 15870, 34),
          candidate("mne-2025-aford", "Tiwonge Mzumara", "AFORD", 10960, 23.5),
        ],
        {
          registeredVoters: 72100,
          totalValidVotes: 46650,
          spoiltVotes: 790,
          localGovernment: {
            wards: [
              ward("ekwendeni-2025", "Ekwendeni Ward", [
                candidate(
                  "ekwendeni-2025-mcp",
                  "Grace Nyasulu",
                  "MCP",
                  4380,
                  42.2,
                  true,
                ),
                candidate(
                  "ekwendeni-2025-utm",
                  "Violet Kanyika",
                  "UTM",
                  3740,
                  36,
                ),
                candidate(
                  "ekwendeni-2025-aford",
                  "Robert Mkandawire",
                  "AFORD",
                  2260,
                  21.8,
                ),
              ]),
              ward("emfeni-2025", "Emfeni Ward", [
                candidate(
                  "emfeni-2025-mcp",
                  "Ellen Jere",
                  "MCP",
                  4210,
                  40.7,
                  true,
                ),
                candidate("emfeni-2025-utm", "Joseph Mvula", "UTM", 3490, 33.7),
                candidate(
                  "emfeni-2025-aford",
                  "Sunganani Mwafulirwa",
                  "AFORD",
                  2650,
                  25.6,
                ),
              ]),
            ],
          },
        },
      ),
    ],
  },
];
