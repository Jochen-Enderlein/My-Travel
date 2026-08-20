"use client"

import { useEffect, useState } from "react";

export type SearchResult = {
    id: string;
    label: string;
    latitude: number;
    longitude: number;
};

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 400;

// Forward-geocodes via Nominatim's /search endpoint, debounced so typing
// doesn't fire a request per keystroke.
export const usePlaceSearch = (query: string) => {
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const trimmed = query.trim();
        if (trimmed.length < MIN_QUERY_LENGTH) {
            setResults([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);

        const timeout = setTimeout(() => {
            fetch(
                `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(trimmed)}&limit=6&accept-language=de`,
                { signal: controller.signal }
            )
                .then((res) => (res.ok ? res.json() : []))
                .then((json: Array<{ place_id: number; display_name: string; lat: string; lon: string }>) => {
                    setResults(
                        json.map((item) => ({
                            id: String(item.place_id),
                            label: item.display_name,
                            latitude: parseFloat(item.lat),
                            longitude: parseFloat(item.lon),
                        }))
                    );
                    setLoading(false);
                })
                .catch((error) => {
                    if (error.name === "AbortError") return;
                    setResults([]);
                    setLoading(false);
                });
        }, DEBOUNCE_MS);

        return () => {
            clearTimeout(timeout);
            controller.abort();
        };
    }, [query]);

    return { results, loading };
};
