import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
} from "geojson";
import "maplibre-gl/dist/maplibre-gl.css";
import { getPartyColor } from "@/lib/party-colors";

type Coordinate = {
  lat: number;
  lng: number;
};

type ConstituencyMapProperties = GeoJsonProperties & {
  id?: string;
  parentId?: string;
  kind?: string;
  name?: string;
};

type ConstituencyMapFeature = Feature<Geometry, ConstituencyMapProperties>;

type ConstituencyMapFeatureCollection = FeatureCollection<
  Geometry,
  ConstituencyMapProperties
>;

type Bounds = [[number, number], [number, number]];

export const ConstituencyMap = component$<{
  constituencyId: string;
  constituencyName: string;
  center: Coordinate;
  winnerParty: string;
  selectedYear: number;
  wards: string[];
  geoJsonUrl?: string;
}>(
  ({
    constituencyId,
    constituencyName,
    center,
    winnerParty,
    selectedYear,
    wards,
    geoJsonUrl = "/geo/constituency-samples.geojson",
  }) => {
    const mapContainer = useSignal<Element>();
    const winnerColor = getPartyColor(winnerParty);

    // MapLibre is intentionally loaded only after this component is visible in the browser.
    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(async ({ cleanup, track }) => {
      track(() => `${constituencyId}:${winnerParty}:${selectedYear}`);

      if (!mapContainer.value) return;

      const maplibregl = await import("maplibre-gl");
      const response = await fetch(geoJsonUrl);
      const geoJson =
        (await response.json()) as ConstituencyMapFeatureCollection;
      const selectedFeature = geoJson.features.find(
        (feature) =>
          feature.properties?.id === constituencyId &&
          feature.properties.kind === "constituency",
      );
      const bounds = selectedFeature ? getBounds(selectedFeature) : undefined;

      const map = new maplibregl.Map({
        container: mapContainer.value as HTMLElement,
        style: {
          version: 8,
          sources: {},
          layers: [
            {
              id: "background",
              type: "background",
              paint: {
                "background-color": "#efe6d9",
              },
            },
          ],
        },
        center: [center.lng, center.lat],
        zoom: 8.8,
        attributionControl: false,
        interactive: true,
      });

      map.addControl(
        new maplibregl.NavigationControl({ visualizePitch: false }),
        "top-right",
      );

      map.once("load", () => {
        map.addSource("constituencies", {
          type: "geojson",
          data: geoJson,
        });

        map.addLayer({
          id: "selected-constituency-fill",
          type: "fill",
          source: "constituencies",
          filter: [
            "all",
            ["==", ["get", "kind"], "constituency"],
            ["==", ["get", "id"], constituencyId],
          ],
          paint: {
            "fill-color": winnerColor,
            "fill-opacity": 0.42,
          },
        });

        map.addLayer({
          id: "selected-constituency-outline",
          type: "line",
          source: "constituencies",
          filter: [
            "all",
            ["==", ["get", "kind"], "constituency"],
            ["==", ["get", "id"], constituencyId],
          ],
          paint: {
            "line-color": "#0a0a0a",
            "line-width": 2,
          },
        });

        map.addLayer({
          id: "ward-outlines",
          type: "line",
          source: "constituencies",
          filter: [
            "all",
            ["==", ["get", "kind"], "ward"],
            ["==", ["get", "parentId"], constituencyId],
          ],
          paint: {
            "line-color": "#0a0a0a",
            "line-dasharray": [2, 2],
            "line-opacity": 0.76,
            "line-width": 1.4,
          },
        });

        if (bounds) {
          map.fitBounds(bounds, { padding: 44, duration: 0 });
        }
      });

      cleanup(() => {
        map.remove();
      });
    });

    return (
      <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Constituency map
            </p>
            <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
              {constituencyName}
            </h2>
          </div>
          <p class="text-sm text-[var(--color-muted)]">
            {center.lat.toFixed(3)}, {center.lng.toFixed(3)}
          </p>
        </div>

        <div
          class="mt-5 flex h-[360px] items-center justify-center overflow-hidden border editorial-rule bg-[var(--color-paper)] text-center text-sm leading-6 text-[var(--color-muted)]"
          ref={mapContainer}
          role="img"
          aria-label={`${constituencyName} map showing ${selectedYear} ${winnerParty} winner color and ward outlines`}
        >
          Map loading. {constituencyName} is centered near{" "}
          {center.lat.toFixed(3)}, {center.lng.toFixed(3)}.
        </div>

        <div class="mt-4 flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
          <span class="flex items-center gap-2">
            <span
              class="block h-3 w-3"
              style={{ backgroundColor: winnerColor }}
            />
            {selectedYear} winner: {winnerParty}
          </span>
          <span>Ward outlines: {wards.join(", ")}</span>
        </div>
      </section>
    );
  },
);

function getBounds(feature: ConstituencyMapFeature): Bounds | undefined {
  const coordinates =
    feature.geometry && "coordinates" in feature.geometry
      ? collectPositions(feature.geometry.coordinates)
      : [];
  if (coordinates.length === 0) return undefined;

  const lngs = coordinates.map((coordinate) => coordinate[0]);
  const lats = coordinates.map((coordinate) => coordinate[1]);

  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

function collectPositions(value: unknown): [number, number][] {
  if (!Array.isArray(value)) return [];

  if (
    value.length >= 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number"
  ) {
    return [[value[0], value[1]]];
  }

  return value.flatMap((item) => collectPositions(item));
}
