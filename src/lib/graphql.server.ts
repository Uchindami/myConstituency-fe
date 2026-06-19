const DEFAULT_GRAPHQL_URL = "http://127.0.0.1:8080/graphql";
const GRAPHQL_TIMEOUT_MS = 10_000;

type GraphqlError = {
  message?: string;
  extensions?: { code?: string; requestId?: string };
};

type GraphqlEnvelope<T> = {
  data?: T;
  errors?: GraphqlError[];
};

export class BackendUnavailableError extends Error {
  readonly code: string;
  readonly requestId?: string;

  constructor(message: string, code = "BACKEND_UNAVAILABLE", requestId?: string) {
    super(message);
    this.name = "BackendUnavailableError";
    this.code = code;
    this.requestId = requestId;
  }
}

export function resolveGraphqlUrl(
  readEnv: (name: string) => string | undefined,
): string {
  return (
    readEnv("MYCONSTITUENCY_BACKEND_GRAPHQL_URL")?.trim() ||
    DEFAULT_GRAPHQL_URL
  );
}

export async function graphqlRequest<T>(
  endpoint: string,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(GRAPHQL_TIMEOUT_MS),
    });
  } catch {
    throw new BackendUnavailableError(
      "The civic-data service is temporarily unavailable.",
    );
  }

  const requestId = response.headers.get("x-request-id") ?? undefined;
  let payload: GraphqlEnvelope<T>;

  try {
    payload = (await response.json()) as GraphqlEnvelope<T>;
  } catch {
    throw new BackendUnavailableError(
      "The civic-data service returned an invalid response.",
      "INVALID_BACKEND_RESPONSE",
      requestId,
    );
  }

  const error = payload.errors?.[0];
  if (!response.ok || error || !payload.data) {
    throw new BackendUnavailableError(
      error?.message || "The civic-data request could not be completed.",
      error?.extensions?.code || "BACKEND_REQUEST_FAILED",
      error?.extensions?.requestId || requestId,
    );
  }

  return payload.data;
}
