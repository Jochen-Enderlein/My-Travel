"use client"

import "leaflet/dist/leaflet.css";
import "../styles/controls.css";
import "../lib/defaultIcon";

import L from "leaflet";
import { Loader2, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { GeoJSON, LayersControl, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useThumbnails, type NextcloudSettings, type PhotoRef } from "@/features/nextcloud";
import { getCoverPhoto, type Place } from "@/features/places";
import { useCityBoundaries } from "../hooks/useCityBoundaries";
import { useGeolocation, type Coordinates } from "../hooks/useGeolocation";
import { usePlaceSearch, type SearchResult } from "../hooks/usePlaceSearch";
import type { PlaceDetails } from "../hooks/useReverseGeocode";
import { createPhotoIcon, locationIcon, pendingIcon } from "../lib/markerIcon";
import { PlaceCard } from "./PlaceCard";

// Below this zoom level, saved places always show the plain pin — the photo
// marker takes over once you're zoomed in past city level.
const PHOTO_MARKER_MIN_ZOOM = 13;
const EMPTY_NEXTCLOUD_SETTINGS: NextcloudSettings = { baseUrl: "", username: "", appPassword: "" };

const LOCATE_ICON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/></svg>';

const DEFAULT_POSITION: Coordinates = { latitude: 51.505, longitude: -0.09 };

const Recenter = ({ position }: { position: Coordinates }) => {
    const map = useMap();

    useEffect(() => {
        map.setView([position.latitude, position.longitude]);
    }, [map, position]);

    return null;
};

const SearchBar = ({
    query,
    onQueryChange,
    inset,
    results,
    loading,
    onSelectResult,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    inset: boolean;
    results: SearchResult[];
    loading: boolean;
    onSelectResult: (result: SearchResult) => void;
}) => (
    <div
        className={`absolute top-2 right-14 z-[1000] md:right-auto md:w-72 ${
            // when the sidebar is collapsed, leave room for the floating toggle button
            inset ? "left-16" : "left-2"
        }`}
    >
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 shadow-sm">
            <Search size={16} className="shrink-0 text-stone-400" />
            <input
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Ort auf der Karte suchen…"
                className="w-full min-w-0 bg-transparent text-sm text-stone-700 outline-none placeholder:text-stone-400"
            />
            {loading && <Loader2 size={14} className="shrink-0 animate-spin text-stone-400" />}
        </div>

        {query.trim().length >= 3 && (
            <ul className="mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
                {loading && <li className="px-3 py-2 text-sm text-stone-400">Suche…</li>}
                {!loading && results.length === 0 && (
                    <li className="px-3 py-2 text-sm text-stone-400">Keine Ergebnisse</li>
                )}
                {!loading &&
                    results.map((result) => (
                        <li key={result.id}>
                            <button
                                onClick={() => onSelectResult(result)}
                                className="block w-full truncate px-3 py-2 text-left text-sm text-stone-700 transition-colors hover:bg-stone-50"
                            >
                                {result.label}
                            </button>
                        </li>
                    ))}
            </ul>
        )}
    </div>
);

const LocateControl = ({ onLocate }: { onLocate: () => void }) => {
    const map = useMap();

    useEffect(() => {
        const control = new L.Control({ position: "topright" });

        control.onAdd = () => {
            const container = L.DomUtil.create("div", "leaflet-bar leaflet-control");
            const link = L.DomUtil.create("a", "", container);
            link.href = "#";
            link.title = "Meinen Standort finden";
            link.setAttribute("role", "button");
            link.setAttribute("aria-label", "Meinen Standort finden");
            link.style.display = "flex";
            link.style.alignItems = "center";
            link.style.justifyContent = "center";
            link.innerHTML = LOCATE_ICON_SVG;

            L.DomEvent.disableClickPropagation(container);
            L.DomEvent.on(link, "click", (event) => {
                L.DomEvent.preventDefault(event);
                onLocate();
            });

            return container;
        };

        control.addTo(map);
        return () => {
            control.remove();
        };
    }, [map, onLocate]);

    return null;
};

const AddPlaceButton = ({ picking, onClick }: { picking: boolean; onClick: () => void }) => (
    <button
        onClick={onClick}
        aria-label={picking ? "Auswahl abbrechen" : "Ort hinzufügen"}
        className={`absolute right-4 bottom-8 z-[1000] flex size-14 items-center justify-center rounded-full text-white shadow-lg transition-colors ${
            picking ? "bg-stone-600 hover:bg-stone-500" : "bg-stone-900 hover:bg-stone-700"
        }`}
    >
        {picking ? <X size={26} /> : <Plus size={26} />}
    </button>
);

const PickingHint = () => (
    <p className="absolute top-2 left-1/2 z-[1000] -translate-x-1/2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm whitespace-nowrap text-stone-700 shadow-sm">
        Tippe auf die Karte, um einen Ort auszuwählen
    </p>
);

const MapClickHandler = ({ active, onSelect }: { active: boolean; onSelect: (position: Coordinates) => void }) => {
    useMapEvents({
        click(event) {
            if (!active) return;
            onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng });
        },
    });

    return null;
};

export type FlyTarget = { coordinates: Coordinates; token: number } | null;

const FlyToPlace = ({ target }: { target: FlyTarget }) => {
    const map = useMap();

    useEffect(() => {
        if (!target) return;
        map.flyTo([target.coordinates.latitude, target.coordinates.longitude], Math.max(map.getZoom(), 14));
    }, [target, map]);

    return null;
};

const ZoomTracker = ({ onZoomChange }: { onZoomChange: (zoom: number) => void }) => {
    const map = useMapEvents({
        zoomend: () => onZoomChange(map.getZoom()),
    });

    useEffect(() => {
        onZoomChange(map.getZoom());
    }, [map, onZoomChange]);

    return null;
};

type MapProps = {
    sidebarOpen?: boolean;
    picking: boolean;
    onAddPlaceClick: () => void;
    selectedPlace: Coordinates | null;
    onSelect: (place: Coordinates) => void;
    onCloseCard: () => void;
    places: Place[];
    onSavePlace: (details: PlaceDetails) => void;
    flyTarget: FlyTarget;
    onOpenPlaceDetails: (placeId: string) => void;
    nextcloud: NextcloudSettings | null;
};

export const Map = ({
    sidebarOpen = false,
    picking,
    onAddPlaceClick,
    selectedPlace,
    onSelect,
    onCloseCard,
    places,
    onSavePlace,
    flyTarget,
    onOpenPlaceDetails,
    nextcloud,
}: MapProps) => {
    const { position, error, loading, locate } = useGeolocation();
    const center = position ?? DEFAULT_POSITION;
    const [query, setQuery] = useState("");
    const [zoom, setZoom] = useState(13);
    const cityBoundaries = useCityBoundaries(places);
    const { results: searchResults, loading: searching } = usePlaceSearch(query);

    const placeCoverPhotos = useMemo(
        () => (nextcloud ? places.map((place) => getCoverPhoto(place)).filter((photo): photo is PhotoRef => Boolean(photo)) : []),
        [places, nextcloud]
    );
    const placeThumbnails = useThumbnails(nextcloud ?? EMPTY_NEXTCLOUD_SETTINGS, placeCoverPhotos);

    const placeMarkers = useMemo(
        () =>
            places.map((place) => {
                const photo = getCoverPhoto(place);
                const photoUrl = photo ? placeThumbnails[photo.path] : undefined;
                const showPhoto = zoom >= PHOTO_MARKER_MIN_ZOOM && Boolean(photoUrl);
                return { place, icon: showPhoto ? createPhotoIcon(photoUrl!) : locationIcon };
            }),
        [places, placeThumbnails, zoom]
    );

    const handleSelectSearchResult = (result: SearchResult) => {
        setQuery("");
        onSelect({ latitude: result.latitude, longitude: result.longitude });
    };

    return (
        <div className="relative flex h-full min-w-0 flex-1 flex-col p-2 md:p-4">
            <div
                className="relative min-h-0 flex-1 rounded-2xl transition-[box-shadow] duration-200"
                style={{ boxShadow: picking ? "0 0 0 2px white, 0 0 0 4px #1c1917" : "none" }}
            >
                <MapContainer
                    center={[center.latitude, center.longitude]}
                    zoom={13}
                    style={{
                        height: "100%",
                        width: "100%",
                        borderRadius: 16,
                        overflow: "hidden",
                        cursor: picking ? "crosshair" : undefined,
                    }}
                    zoomControl={false}
                >
                    <SearchBar
                        query={query}
                        onQueryChange={setQuery}
                        inset={!sidebarOpen}
                        results={searchResults}
                        loading={searching}
                        onSelectResult={handleSelectSearchResult}
                    />
                    <LocateControl onLocate={locate} />
                    <MapClickHandler active={picking} onSelect={onSelect} />
                    <FlyToPlace target={flyTarget} />
                    <ZoomTracker onZoomChange={setZoom} />
                    {picking && <PickingHint />}
                    {error && (
                        <p className="absolute bottom-8 left-1/2 z-[1000] max-w-[calc(100%-8rem)] -translate-x-1/2 truncate rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-600 shadow-sm">
                            Standort konnte nicht bestimmt werden: {error}
                        </p>
                    )}
                    <LayersControl position="topright">
                        <LayersControl.BaseLayer checked name="Straße">
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                        </LayersControl.BaseLayer>
                        <LayersControl.BaseLayer name="Satellit">
                            <TileLayer
                                attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a>'
                                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                            />
                        </LayersControl.BaseLayer>
                    </LayersControl>
                    {!loading && position && (
                        <>
                            <Recenter position={position} />
                            <Marker position={[position.latitude, position.longitude]} icon={locationIcon}>
                                <Popup>
                                    <span className="mb-1 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
                                        Dein Standort
                                    </span>
                                    <p className="font-semibold text-stone-900">Du bist hier</p>
                                </Popup>
                            </Marker>
                        </>
                    )}
                    {cityBoundaries.map((boundary) => (
                        <GeoJSON
                            key={boundary.key}
                            data={boundary.geometry}
                            style={{ color: "#1c1917", weight: 1.5, fillColor: "#1c1917", fillOpacity: 0.12 }}
                        />
                    ))}
                    {placeMarkers.map(({ place, icon }) => (
                        <Marker
                            key={place.id}
                            position={[place.latitude, place.longitude]}
                            icon={icon}
                            eventHandlers={{ click: () => onOpenPlaceDetails(place.id) }}
                        />
                    ))}
                    {selectedPlace && (
                        <Marker position={[selectedPlace.latitude, selectedPlace.longitude]} icon={pendingIcon} />
                    )}
                </MapContainer>
            </div>

            <div
                className={`shrink-0 overflow-hidden transition-[height,margin-top] duration-300 ease-in-out ${
                    selectedPlace ? "mt-2 h-80 md:mt-4 md:h-96" : "h-0"
                }`}
            >
                {selectedPlace && (
                    <PlaceCard place={selectedPlace} places={places} onClose={onCloseCard} onSave={onSavePlace} />
                )}
            </div>
        </div>
    );
};
