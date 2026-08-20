"use client"

import { useCallback, useEffect, useState } from "react";

export type Coordinates = {
    latitude: number;
    longitude: number;
};

type GeolocationState = {
    position: Coordinates | null;
    error: string | null;
    loading: boolean;
};

const isGeolocationSupported = () => typeof navigator !== "undefined" && "geolocation" in navigator;

export const useGeolocation = () => {
    const [state, setState] = useState<GeolocationState>(() =>
        isGeolocationSupported()
            ? { position: null, error: null, loading: true }
            : { position: null, error: "Geolocation is not supported by this browser.", loading: false }
    );

    const locate = useCallback(() => {
        if (!isGeolocationSupported()) {
            return;
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setState({
                    position: { latitude: coords.latitude, longitude: coords.longitude },
                    error: null,
                    loading: false,
                });
            },
            (error) => {
                setState({ position: null, error: error.message, loading: false });
            },
            { enableHighAccuracy: true }
        );
    }, []);

    useEffect(() => {
        locate();
    }, [locate]);

    return { ...state, locate };
};
