import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import type { ElectionResult } from "@/data/mock/constituencies";
import {
  buildDominanceTimeline,
  createPercentScale,
  createYearBandScale,
} from "@/lib/chart-utils";
import { getPartyColor } from "@/lib/party-colors";

const chartWidth = 720;
const chartHeight = 220;
const chartPadding = {
  top: 24,
  right: 24,
  bottom: 44,
  left: 48,
};

export const DominanceTimeline = component$<{
  results: ElectionResult[];
}>(({ results }) => {
  const chartRef = useSignal<Element>();
  const points = buildDominanceTimeline(results);
  const innerWidth = chartWidth - chartPadding.left - chartPadding.right;
  const innerHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const xScale = createYearBandScale(
    points.map((point) => point.year),
    innerWidth,
  );
  const yScale = createPercentScale(innerHeight);
  const yTicks = [25, 50, 75, 100];

  // GSAP is intentionally loaded only after the chart is visible in the browser.
  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ track }) => {
    track(() =>
      points.map((point) => `${point.year}:${point.party}`).join("|"),
    );

    if (
      !chartRef.value ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const { gsap } = await import("gsap");
    gsap.fromTo(
      chartRef.value.querySelectorAll("[data-chart-mark]"),
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, ease: "power2.out" },
    );
  });

  return (
    <section class="panel">
      <div class="row-between">
        <div>
          <p class="eyebrow">Dominance timeline</p>
          <h2 class="title-md mt-sm">Winning vote share by year</h2>
        </div>
        <p class="text-sm muted">{points.length} elections</p>
      </div>

      <svg
        ref={chartRef}
        class="chart-svg"
        role="img"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
      >
        <title>Dominance timeline</title>
        <desc>
          Winning party vote share across the sampled constituency election
          years.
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
                {tick}%
              </text>
            </g>
          ))}

          {points.map((point) => {
            const x = (xScale(point.year) ?? 0) + xScale.bandwidth() / 2;
            const y = yScale(point.voteShare);

            return (
              <g key={point.year} data-chart-mark>
                <line
                  stroke={getPartyColor(point.party)}
                  stroke-width="3"
                  x1={x}
                  x2={x}
                  y1={innerHeight}
                  y2={y}
                />
                <circle cx={x} cy={y} fill={getPartyColor(point.party)} r="6" />
                <text
                  fill="var(--color-ink)"
                  font-size="12"
                  font-weight="700"
                  text-anchor="middle"
                  x={x}
                  y={y - 12}
                >
                  {point.party}
                </text>
                <text
                  fill="var(--color-muted)"
                  font-size="11"
                  text-anchor="middle"
                  x={x}
                  y={innerHeight + 26}
                >
                  {point.year}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      <p class="chart-summary">
        {points
          .map(
            (point) =>
              `${point.year}: ${point.party} won with ${point.voteShare.toFixed(
                1,
              )}%`,
          )
          .join("; ")}
        .
      </p>
    </section>
  );
});
