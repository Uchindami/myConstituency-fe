import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MOCK_CONSTITUENCIES } from "../src/data/mock/constituencies";

type ValidationIssue = {
  path: string;
  message: string;
};

type GeoJsonFeature = {
  properties?: {
    id?: string;
    parentId?: string;
    kind?: string;
  };
};

type GeoJsonFeatureCollection = {
  features: GeoJsonFeature[];
};

const issues: ValidationIssue[] = [];

function report(path: string, message: string): void {
  issues.push({ path, message });
}

function expectUnique(values: string[], path: string): void {
  const seen = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      report(path, `Duplicate value "${value}"`);
    }

    seen.add(value);
  }
}

if (MOCK_CONSTITUENCIES.length !== 3) {
  report(
    "MOCK_CONSTITUENCIES",
    `Expected 3 MVP samples, found ${MOCK_CONSTITUENCIES.length}`,
  );
}

expectUnique(
  MOCK_CONSTITUENCIES.map((constituency) => constituency.id),
  "MOCK_CONSTITUENCIES.id",
);

for (const constituency of MOCK_CONSTITUENCIES) {
  const basePath = `MOCK_CONSTITUENCIES.${constituency.id}`;

  if (constituency.boundaryVersion !== "2022") {
    report(basePath, "Current constituency profile must use 2022 boundary era");
  }

  if (constituency.boundarySetCode !== "MW-PARL-229") {
    report(basePath, "Current constituency profile must use MW-PARL-229");
  }

  if (!constituency.constituencyCode) {
    report(basePath, "Missing current constituency code");
  }

  if (constituency.wards.length === 0) {
    report(basePath, "Expected at least one ward sample");
  }

  if (!constituency.voterRegistration2025) {
    report(basePath, "Missing 2025 voter registration snapshot");
  }

  expectUnique(
    constituency.results.map((result) => result.electionYear.toString()),
    `${basePath}.results.electionYear`,
  );

  for (const result of constituency.results) {
    const resultPath = `${basePath}.results.${result.electionYear}`;
    const winners = result.candidates.filter((candidate) => candidate.isWinner);

    if (!result.boundaryVersion) {
      report(resultPath, "Missing boundary version");
    }

    if (!result.boundarySetCode) {
      report(resultPath, "Missing boundary set code");
    }

    if (winners.length !== 1) {
      report(resultPath, `Expected one winner, found ${winners.length}`);
    }

    if (
      !result.candidates.some(
        (candidate) => candidate.candidateId === result.winner.candidateId,
      )
    ) {
      report(resultPath, "Winner is not present in candidates list");
    }

    if (!result.sources?.length) {
      report(resultPath, "Missing source document");
    }

    for (const candidate of result.candidates) {
      const candidatePath = `${resultPath}.candidates.${candidate.candidateId}`;

      if (candidate.voteShare < 0 || candidate.voteShare > 100) {
        report(candidatePath, "Vote share must be between 0 and 100");
      }

      if (candidate.votes < 0) {
        report(candidatePath, "Votes must not be negative");
      }

      if (!candidate.sourceRecordId) {
        report(candidatePath, "Missing source record ID");
      }
    }

    for (const ward of result.localGovernment?.wards ?? []) {
      const wardPath = `${resultPath}.localGovernment.wards.${ward.wardId}`;

      if (
        !ward.candidates.some(
          (candidate) => candidate.candidateId === ward.winner.candidateId,
        )
      ) {
        report(wardPath, "Ward winner is not present in ward candidates list");
      }

      if (ward.candidates.length === 0) {
        report(wardPath, "Ward has no candidates");
      }
    }
  }
}

const geoJsonPath = resolve("public/geo/constituency-samples.geojson");
const geoJson = JSON.parse(
  readFileSync(geoJsonPath, "utf8"),
) as GeoJsonFeatureCollection;
const constituencyFeatureIds = new Set(
  geoJson.features
    .filter((feature) => feature.properties?.kind === "constituency")
    .map((feature) => feature.properties?.id),
);

for (const constituency of MOCK_CONSTITUENCIES) {
  if (!constituencyFeatureIds.has(constituency.id)) {
    report(
      `public/geo/constituency-samples.geojson.${constituency.id}`,
      "Missing constituency feature",
    );
  }

  const wardFeatureCount = geoJson.features.filter(
    (feature) =>
      feature.properties?.kind === "ward" &&
      feature.properties.parentId === constituency.id,
  ).length;

  if (wardFeatureCount !== constituency.wards.length) {
    report(
      `public/geo/constituency-samples.geojson.${constituency.id}.wards`,
      `Expected ${constituency.wards.length} ward features, found ${wardFeatureCount}`,
    );
  }
}

if (issues.length > 0) {
  console.error("Mock civic data validation failed:");

  for (const issue of issues) {
    console.error(`- ${issue.path}: ${issue.message}`);
  }

  process.exit(1);
}

console.log(
  `Mock civic data validation passed for ${MOCK_CONSTITUENCIES.length} constituencies and ${geoJson.features.length} GeoJSON features.`,
);
