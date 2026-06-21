import {
  loadConstituencyProfile,
  loadConstituencySummaries,
  loadRecentElections,
} from "../src/lib/civic-api.server";
import { searchConstituencySummaries } from "../src/lib/constituency-summaries";

type WorkflowName = "landing" | "search" | "constituency";
type Measurement = {
  workflow: WorkflowName;
  durationMs: number;
  graphqlRequests: number;
  ok: boolean;
  resultCount?: number;
  error?: string;
};

const args = Object.fromEntries(
  process.argv.slice(2).map((argument) => {
    const [key, value = "true"] = argument.replace(/^--/, "").split("=", 2);
    return [key, value];
  }),
);

if (args.help) {
  console.log(
    "bun run perf:backend-workflows --endpoint=http://127.0.0.1:8080/graphql --workflow=all --slug=lilongwe-city-centre --query=lilongwe --iterations=3",
  );
  process.exit(0);
}

const endpoint = args.endpoint ?? "http://127.0.0.1:8080/graphql";
const slug = args.slug ?? "lilongwe-city-centre";
const searchQuery = args.query ?? "lilongwe";
const iterations = Math.max(1, Number(args.iterations ?? 3));
const requestedWorkflow = args.workflow ?? "all";
const workflows: WorkflowName[] =
  requestedWorkflow === "all"
    ? ["landing", "search", "constituency"]
    : [requestedWorkflow as WorkflowName];

let graphqlRequestCount = 0;
const originalFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  if (url === endpoint) graphqlRequestCount += 1;
  return originalFetch(input, init);
};

if (
  !workflows.every((workflow) =>
    ["landing", "search", "constituency"].includes(workflow),
  )
) {
  throw new Error("--workflow must be landing, search, constituency, or all");
}

async function runWorkflow(workflow: WorkflowName): Promise<number> {
  switch (workflow) {
    case "landing": {
      // This mirrors src/routes/index.tsx: both backend loaders run in parallel.
      const [constituencies, elections] = await Promise.all([
        loadConstituencySummaries(endpoint),
        loadRecentElections(endpoint),
      ]);
      return constituencies.length + elections.length;
    }
    case "search": {
      // Search currently reloads the directory, then filters locally in Qwik.
      const constituencies = await loadConstituencySummaries(endpoint);
      return searchConstituencySummaries(constituencies, searchQuery).length;
    }
    case "constituency": {
      // This includes profile + election directory + contest queries (concurrency 2).
      const profile = await loadConstituencyProfile(endpoint, slug);
      if (!profile) throw new Error(`constituency not found: ${slug}`);
      return profile.parliamentaryResults.length;
    }
  }
}

const measurements: Measurement[] = [];
for (let iteration = 0; iteration < iterations; iteration += 1) {
  for (const workflow of workflows) {
    const startedAt = performance.now();
    const requestsBefore = graphqlRequestCount;
    try {
      const resultCount = await runWorkflow(workflow);
      measurements.push({
        workflow,
        durationMs: performance.now() - startedAt,
        graphqlRequests: graphqlRequestCount - requestsBefore,
        ok: true,
        resultCount,
      });
    } catch (error) {
      measurements.push({
        workflow,
        durationMs: performance.now() - startedAt,
        graphqlRequests: graphqlRequestCount - requestsBefore,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

function percentile(values: number[], fraction: number): number {
  const sorted = [...values].sort((left, right) => left - right);
  return (
    sorted[
      Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)
    ] ?? 0
  );
}

const summaries = workflows.map((workflow) => {
  const results = measurements.filter(
    (measurement) => measurement.workflow === workflow,
  );
  const durations = results.map((measurement) => measurement.durationMs);
  return {
    workflow,
    runs: results.length,
    failures: results.filter((measurement) => !measurement.ok).length,
    graphqlRequests: results.map((measurement) => measurement.graphqlRequests),
    latencyMs: {
      min: Number(Math.min(...durations).toFixed(2)),
      p50: Number(percentile(durations, 0.5).toFixed(2)),
      p95: Number(percentile(durations, 0.95).toFixed(2)),
      max: Number(Math.max(...durations).toFixed(2)),
    },
    resultCounts: results.map((measurement) => measurement.resultCount),
    errors: results.flatMap((measurement) =>
      measurement.error ? [measurement.error] : [],
    ),
  };
});

console.log(
  JSON.stringify(
    { endpoint, slug, searchQuery, iterations, workflows: summaries },
    null,
    2,
  ),
);

process.exitCode = measurements.some((measurement) => !measurement.ok) ? 1 : 0;
