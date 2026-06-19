import { afterEach, describe, expect, test } from "bun:test";
import { formatEnumLabel } from "../src/lib/civic-api.server";
import {
  BackendUnavailableError,
  graphqlRequest,
  resolveGraphqlUrl,
} from "../src/lib/graphql.server";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("frontend backend transport", () => {
  test("selects host development by default and accepts container overrides", () => {
    expect(resolveGraphqlUrl(() => undefined)).toBe(
      "http://127.0.0.1:8080/graphql",
    );
    expect(
      resolveGraphqlUrl(() => "http://myconstituency-backend:8080/graphql"),
    ).toBe("http://myconstituency-backend:8080/graphql");
  });

  test("returns GraphQL data", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ data: { constituencies: [] } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });

    const data = await graphqlRequest<{ constituencies: unknown[] }>(
      "http://backend/graphql",
      "query { constituencies { id } }",
    );

    expect(data.constituencies).toEqual([]);
  });

  test("preserves public GraphQL error metadata", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          errors: [
            {
              message: "Query is too complex",
              extensions: { code: "QUERY_TOO_COMPLEX", requestId: "request-1" },
            },
          ],
        }),
        { status: 400, headers: { "content-type": "application/json" } },
      );

    try {
      await graphqlRequest("http://backend/graphql", "query { deep }");
      throw new Error("expected request to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(BackendUnavailableError);
      expect((error as BackendUnavailableError).code).toBe("QUERY_TOO_COMPLEX");
      expect((error as BackendUnavailableError).requestId).toBe("request-1");
    }
  });

  test("formats GraphQL enum values for display", () => {
    expect(formatEnumLabel("FRESH_PRESIDENTIAL")).toBe("Fresh Presidential");
  });
});
