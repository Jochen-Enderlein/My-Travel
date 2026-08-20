"use client"

import { useEffect, useState } from "react";
import type { Coordinates } from "./useGeolocation";
import { continentForCountryCode } from "../lib/continents";

export type PlaceDetails = {
    name: string;
    country?: string;
    continent?: string;
    state?: string;
    county?: string;
};

type ReverseGeocodeState = {
    data: PlaceDetails | null;
    loading: boolean;
    error: string | null;
};

// Uses OpenStreetMap's Nominatim reverse-geocoding endpoint, the same data
// source as the map tiles. Fine for light, interactive use (max ~1 req/s);
// a real deployment should proxy this through a backend or a paid provider.
export const useReverseGeocode = (place: Coordinates | null) => {
    const [state, setState] = useState<ReverseGeocodeState>({ data: null, loading: false, error: null });

    useEffect(() => {
        if (!place) {
            setState({ data: null, loading: false, error: null });
            return;
        }

        const controller = new AbortController();
        setState({ data: null, loading: true, error: null });

        fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${place.latitude}&lon=${place.longitude}&addressdetails=1&accept-language=de`,
            { signal: controller.signal }
        )
            .then((res) => {
                if (!res.ok) throw new Error("request failed");
                return res.json();
            })
            .then((json) => {
                const address = json.address ?? {};
                setState({
                    data: {
                        name: address.city ?? address.town ?? address.village ?? address.municipality ?? json.display_name ?? "Unbekannter Ort",
                        country: address.country,
                        continent: continentForCountryCode(address.country_code),
                        state: address.state,
                        county: address.county ?? address.state_district,
                    },
                    loading: false,
                    error: null,
                });
            })
            .catch((error) => {
                if (error.name === "AbortError") return;
                setState({ data: null, loading: false, error: "Ort konnte nicht ermittelt werden." });
            });

        return () => controller.abort();
    }, [place]);

    return state;
};
