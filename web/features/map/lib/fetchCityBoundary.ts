import type { Coordinates } from "../hooks/useGeolocation";

// Looks up the admin boundary at city level (Nominatim zoom=10) containing
// the given point. Returns null for points where Nominatim has no such
// boundary (rural areas, unincorporated land, etc.).
export const fetchCityBoundary = async (place: Coordinates, signal?: AbortSignal): Promise<GeoJSON.Geometry | null> => {
    const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=geojson&lat=${place.latitude}&lon=${place.longitude}&zoom=10&polygon_geojson=1`,
        { signal }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.features?.[0]?.geometry ?? null;
};
