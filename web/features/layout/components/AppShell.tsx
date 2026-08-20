"use client"

import { PanelLeftOpen } from "lucide-react";
import { useState } from "react";
import { Map, type Coordinates, type FlyTarget, type PlaceDetails } from "@/features/map";
import { PlaceDetailsDialog, usePlaces, type Place } from "@/features/places";
import { SettingsDialog, useSettings } from "@/features/settings";
import { Sidebar } from "@/features/sidebar/components";
import { useMediaQuery } from "../hooks/useMediaQuery";

export const AppShell = () => {
    const isDesktop = useMediaQuery("(min-width: 768px)");
    // null = follow the viewport default, boolean = user made an explicit choice
    const [userToggled, setUserToggled] = useState<boolean | null>(null);
    const open = userToggled ?? isDesktop;

    const { places, addPlace, removePlace, addPhotosToPlace, setCoverPhoto } = usePlaces();
    const { settings, setNextcloud } = useSettings();
    const [picking, setPicking] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState<Coordinates | null>(null);
    const [flyTarget, setFlyTarget] = useState<FlyTarget>(null);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [placeDetailsId, setPlaceDetailsId] = useState<string | null>(null);

    // Shared by the sidebar button and the map's own FAB, so either entry
    // point starts/cancels the same picking flow.
    const handleAddPlaceClick = () => {
        if (picking) {
            setPicking(false);
            return;
        }
        setSelectedPlace(null);
        setPicking(true);
    };

    const handleSelect = (place: Coordinates) => {
        setPicking(false);
        setSelectedPlace(place);
        setFlyTarget({ coordinates: place, token: Date.now() });
    };

    const handleSavePlace = (details: PlaceDetails) => {
        if (!selectedPlace) return;
        addPlace({ ...selectedPlace, ...details });
        setSelectedPlace(null);
    };

    const handleNavigateToPlace = (place: Place) => {
        setFlyTarget({ coordinates: { latitude: place.latitude, longitude: place.longitude }, token: Date.now() });
    };

    const placeDetails = places.find((place) => place.id === placeDetailsId) ?? null;

    return (
        <div className="relative flex h-dvh flex-row overflow-hidden">
            {!isDesktop && open && (
                <button
                    aria-label="Sidebar schließen"
                    onClick={() => setUserToggled(false)}
                    className="absolute inset-0 z-[1150] bg-black/30"
                />
            )}

            <Sidebar
                open={open}
                isDesktop={isDesktop}
                // Skip the slide animation for the initial viewport-driven state,
                // otherwise mobile visibly animates the sidebar shut on first paint.
                animate={userToggled !== null}
                onToggle={() => setUserToggled(!open)}
                picking={picking}
                onAddPlaceClick={handleAddPlaceClick}
                places={places}
                onRemovePlace={removePlace}
                onNavigateToPlace={handleNavigateToPlace}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenPlaceDetails={setPlaceDetailsId}
                nextcloud={settings.nextcloud}
            />

            {!open && (
                <button
                    onClick={() => setUserToggled(true)}
                    aria-label="Sidebar ausklappen"
                    // 8px inside the map's rounded corner, which itself is inset by p-2/md:p-4
                    className="absolute top-4 left-4 z-[1100] rounded-lg border border-stone-200 bg-stone-900 p-2 text-white shadow-sm transition-colors hover:bg-stone-700 md:top-6 md:left-6"
                >
                    <PanelLeftOpen size={20} />
                </button>
            )}

            <Map
                sidebarOpen={open && isDesktop}
                picking={picking}
                onAddPlaceClick={handleAddPlaceClick}
                selectedPlace={selectedPlace}
                onSelect={handleSelect}
                onCloseCard={() => setSelectedPlace(null)}
                places={places}
                onSavePlace={handleSavePlace}
                flyTarget={flyTarget}
                onOpenPlaceDetails={setPlaceDetailsId}
                nextcloud={settings.nextcloud}
            />

            {settingsOpen && (
                <SettingsDialog
                    onClose={() => setSettingsOpen(false)}
                    nextcloud={settings.nextcloud}
                    onSaveNextcloud={setNextcloud}
                />
            )}

            {placeDetails && (
                <PlaceDetailsDialog
                    place={placeDetails}
                    nextcloud={settings.nextcloud}
                    onClose={() => setPlaceDetailsId(null)}
                    onAddPhotos={addPhotosToPlace}
                    onSelectCover={setCoverPhoto}
                />
            )}
        </div>
    );
};
