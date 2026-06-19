import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import type { Feature, Geometry } from "geojson";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJsonGeometry, RegistrationCentre } from "@/lib/civic-types";
import {
  buildConstituencyFeatureCollection,
  getGeometryPoint,
  type ConstituencyMapProperties,
} from "@/lib/map-geojson";
import { getPartyColor } from "@/lib/party-colors";

type Bounds = [[number, number], [number, number]];

export const ConstituencyMap = component$<{
  constituencyId: string;
  constituencyName: string;
  geometry?: GeoJsonGeometry;
  centroid?: GeoJsonGeometry;
  winnerParty?: string;
  selectedYear?: number;
  wards: string[];
  registrationCentres: RegistrationCentre[];
}>((props) => {
  const mapContainer = useSignal<Element>();
  const mapError = useSignal(false);
  const winnerColor = getPartyColor(props.winnerParty ?? "IND");

  // MapLibre is intentionally loaded only after this component is visible in the browser.
  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ cleanup, track }) => {
    track(
      () =>
        `${props.constituencyId}:${props.winnerParty}:${props.selectedYear}:${props.registrationCentres.length}`,
    );

    if (!mapContainer.value || !props.geometry) return;

    mapError.value = false;

    try {
      const maplibregl = await import("maplibre-gl");
      const geoJson = buildConstituencyFeatureCollection(
        {
          id: props.constituencyId,
          name: props.constituencyName,
          geometry: props.geometry,
        },
        props.registrationCentres,
      );
      const boundaryFeature = geoJson.features[0];
      const bounds = boundaryFeature ? getBounds(boundaryFeature) : undefined;
      const center = getGeometryPoint(props.centroid) ?? [34.3, -13.25];
      const map = new maplibregl.Map({
        container: mapContainer.value as HTMLElement,
        style: {
          version: 8,
          sources: {},
          layers: [
            {
              id: "background",
              type: "background",
              paint: { "background-color": "#efe6d9" },
            },
          ],
        },
        center,
        zoom: bounds ? 8.8 : 6.5,
        attributionControl: false,
        interactive: true,
      });

      map.addControl(
        new maplibregl.NavigationControl({ visualizePitch: false }),
        "top-right",
      );
      map.once("load", () => {
        map.addSource("constituency-profile", {
          type: "geojson",
          data: geoJson,
        });
        map.addLayer({
          id: "selected-constituency-fill",
          type: "fill",
          source: "constituency-profile",
          filter: ["==", ["get", "kind"], "constituency"],
          paint: { "fill-color": winnerColor, "fill-opacity": 0.42 },
        });
        map.addLayer({
          id: "selected-constituency-outline",
          type: "line",
          source: "constituency-profile",
          filter: ["==", ["get", "kind"], "constituency"],
          paint: { "line-color": "#0a0a0a", "line-width": 2 },
        });
        map.addLayer({
          id: "registration-centres",
          type: "circle",
          source: "constituency-profile",
          filter: ["==", ["get", "kind"], "registration-centre"],
          paint: {
            "circle-color": "#fffaf2",
            "circle-radius": 4,
            "circle-stroke-color": "#0a0a0a",
            "circle-stroke-width": 1.5,
          },
        });

        if (bounds) map.fitBounds(bounds, { padding: 44, duration: 0 });
      });

      cleanup(() => map.remove());
    } catch {
      mapError.value = true;
    }
  });

  return (
    <section class="border editorial-rule bg-[var(--color-panel)] p-5 md:p-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Constituency map
          </p>
          <h2 class="mt-2 font-[var(--font-heading)] text-3xl">
            {props.constituencyName}
          </h2>
        </div>
        <p class="text-sm text-[var(--color-muted)]">
          {props.registrationCentres.length} registration centres
        </p>
      </div>

      {!props.geometry && (
        <p class="mt-5 border editorial-rule bg-[var(--color-paper)] p-5 text-sm leading-6 text-[var(--color-muted)]">
          Boundary geometry is not available from the civic-data service for
          this constituency.
        </p>
      )}
      {props.geometry && (
        <div
          class="mt-5 flex h-[360px] items-center justify-center overflow-hidden border editorial-rule bg-[var(--color-paper)] text-center text-sm leading-6 text-[var(--color-muted)]"
          ref={mapContainer}
          role="img"
          aria-label={`${props.constituencyName} boundary map with ${props.registrationCentres.length} registration centres`}
        >
          {mapError.value
            ? "The boundary map could not be initialized."
            : `Loading the ${props.constituencyName} boundary map.`}
        </div>
      )}

      <div class="mt-4 flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
        {props.winnerParty && props.selectedYear && (
          <span class="flex items-center gap-2">
            <span
              class="block h-3 w-3"
              style={{ backgroundColor: winnerColor }}
            />
            {props.selectedYear} parliamentary winner: {props.winnerParty}
          </span>
        )}
        <span>
          Wards: {props.wards.length ? props.wards.join(", ") : "none listed"}
        </span>
      </div>
    </section>
  );
});

function getBounds(
  feature: Feature<Geometry, ConstituencyMapProperties>,
): Bounds | undefined {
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
