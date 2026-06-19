import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  Point,
} from "geojson";
import type {
  GeoJsonGeometry,
  RegistrationCentre,
} from "@/lib/civic-types";

export type ConstituencyMapProperties = GeoJsonProperties & {
  id: string;
  kind: "constituency" | "registration-centre";
  name: string;
  wardName?: string;
};

export type ConstituencyMapFeatureCollection = FeatureCollection<
  Geometry,
  ConstituencyMapProperties
>;

export function buildConstituencyFeatureCollection(
  constituency: {
    id: string;
    name: string;
    geometry: GeoJsonGeometry;
  },
  centres: RegistrationCentre[],
): ConstituencyMapFeatureCollection {
  const boundaryFeature: Feature<Geometry, ConstituencyMapProperties> = {
    type: "Feature",
    geometry: constituency.geometry,
    properties: {
      id: constituency.id,
      kind: "constituency",
      name: constituency.name,
    },
  };
  const centreFeatures: Array<Feature<Point, ConstituencyMapProperties>> = centres.map(
    (centre) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [centre.longitude, centre.latitude],
      },
      properties: {
        id: centre.id,
        kind: "registration-centre",
        name: centre.name,
        wardName: centre.wardName,
      },
    }),
  );

  return {
    type: "FeatureCollection",
    features: [boundaryFeature, ...centreFeatures],
  };
}

export function getGeometryPoint(
  geometry?: GeoJsonGeometry,
): [number, number] | undefined {
  if (
    geometry?.type !== "Point" ||
    !Array.isArray(geometry.coordinates) ||
    geometry.coordinates.length < 2 ||
    typeof geometry.coordinates[0] !== "number" ||
    typeof geometry.coordinates[1] !== "number"
  ) {
    return undefined;
  }

  return [geometry.coordinates[0], geometry.coordinates[1]];
}
