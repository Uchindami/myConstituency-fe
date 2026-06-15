import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import type { ElectionResult } from "@/data/mock/constituencies";
import {
  buildVoteSwing,
  createPercentScale,
  createYearBandScale,
} from "@/lib/chart-utils";
import { getPartyColor } from "@/lib/party-colors";

const chartWidth = 720;
const chartHeight = 240;
const chartPadding = {
  top: 22,
  right: 24,
  bottom: 46,
  left: 48,
};

export const VoteSwingChart = component$<{
  results: ElectionResult[];
}>(({ results }) => {
  const chartRef = useSignal<Element>();
  const points = buildVoteSwing(results);
  const innerWidth = chartWidth - chartPadding.left - chartPadding.right;
  const innerHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const xScale = createYearBandScale(
    points.map((point) => point.year),
    innerWidth,
  );
  const yScale = createPercentScale(innerHeight);
  const yTicks = [25, 50, 75, 100];
  const summary = points
    .map((point) => {
      const runnerUp = point.runnerUpParty
        ? ` over ${point.runnerUpParty}`
        : "";

      return `${point.year}: ${point.winnerParty}${runnerUp} by ${point.margin.toFixed(
        1,
      )} points`;
    })
    .join("; ");

  // GSAP is intentionally loaded only after the chart is visible in the browser.
  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ track }) => {
    track(() =>
      points.map((point) => `${point.year}:${point.margin}`).join("|"),
    );

    if (
      !chartRef.value ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const { gsap } = await import("gsap");
    gsap.fromTo(
      chartRef.value.querySelectorAll("[data-swing-bar]"),
      { scaleY: 0, transformOrigin: "bottom center" },
      { scaleY: 1, duration: 0.45, stagger: 0.04, ease: "power2.out" },
    );
  });

  return (
    <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Vote swing
          </p>
          <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
            Winner margin over runner-up
          </h2>
        </div>
        <p class="text-sm text-[var(--color-muted)]">percentage points</p>
      </div>

      {points.length === 0 && (
        <p class="mt-5 border-t editorial-rule pt-4 text-sm leading-6 text-[var(--color-muted)]">
          No winner margin data is available for this constituency sample yet.
        </p>
      )}

      {points.length > 0 && (
        <svg
          ref={chartRef}
          class="mt-5 h-auto w-full"
          role="img"
          aria-describedby="vote-swing-summary"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        >
          <title>Vote swing chart</title>
          <desc>
            Margin between the winning parliamentary candidate and the runner-up
            in each sampled election year.
          </desc>
          <g transform={`translate(${chartPadding.left} ${chartPadding.top})`}>
            {yTicks.map((tick) => (
              <g key={tick}>
                <line
                  stroke="var(--color-rule)"
                  x1={0}
                  x2={innerWidth}
                  y1={yScale(tick)}
                  y2={yScale(tick)}
                />
                <text
                  fill="var(--color-muted)"
                  font-size="11"
                  text-anchor="end"
                  x={-10}
                  y={yScale(tick) + 4}
                >
                  {tick}
                </text>
              </g>
            ))}

            {points.map((point) => {
              const x = xScale(point.year) ?? 0;
              const barWidth = xScale.bandwidth();
              const y = yScale(point.margin);
              const height = innerHeight - y;

              return (
                <g key={point.year}>
                  <rect
                    data-swing-bar
                    fill={getPartyColor(point.winnerParty)}
                    height={height}
                    width={barWidth}
                    x={x}
                    y={y}
                  />
                  <text
                    fill="var(--color-ink)"
                    font-size="12"
                    font-weight="700"
                    text-anchor="middle"
                    x={x + barWidth / 2}
                    y={Math.max(y - 8, 12)}
                  >
                    {point.margin.toFixed(1)}
                  </text>
                  <text
                    fill="var(--color-muted)"
                    font-size="11"
                    text-anchor="middle"
                    x={x + barWidth / 2}
                    y={innerHeight + 26}
                  >
                    {point.year}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      )}

      <p
        class="mt-3 text-sm leading-6 text-[var(--color-muted)]"
        id="vote-swing-summary"
      >
        {summary}
        {summary ? "." : ""}
      </p>
    </section>
  );
});
