"use client"

import { Check, Info, Loader2, X } from "lucide-react";
import { findDuplicate, type Place } from "@/features/places";
import { useCityBoundaryPreview } from "../hooks/useCityBoundaryPreview";
import type { Coordinates } from "../hooks/useGeolocation";
import { useReverseGeocode, type PlaceDetails } from "../hooks/useReverseGeocode";

const Field = ({ label, value }: { label: string; value?: string }) => (
    <div>
        <dt className="text-xs text-stone-400">{label}</dt>
        <dd className="mt-1 text-base font-medium text-stone-700">{value ?? "—"}</dd>
    </div>
);

export const PlaceCard = ({
    place,
    places,
    onClose,
    onSave,
}: {
    place: Coordinates;
    places: Place[];
    onClose: () => void;
    onSave: (details: PlaceDetails) => void;
}) => {
    const { data, loading, error } = useReverseGeocode(place);
    const hasBoundary = useCityBoundaryPreview(place);
    const alreadySaved = data ? Boolean(findDuplicate(places, data)) : false;

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-8 py-6">
                <p className="truncate text-lg font-semibold text-stone-900">
                    {loading ? "Ort wird ermittelt…" : (data?.name ?? "Ausgewählter Ort")}
                </p>
                <button
                    onClick={onClose}
                    aria-label="Schließen"
                    className="shrink-0 rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6">
                {loading && (
                    <div className="flex items-center gap-2 text-sm text-stone-500">
                        <Loader2 size={16} className="animate-spin" />
                        Adresse wird geladen…
                    </div>
                )}

                {error && <p className="text-sm text-red-600">{error}</p>}

                {data && !loading && (
                    <>
                        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
                            <Field label="Land" value={data.country} />
                            <Field label="Kontinent" value={data.continent} />
                            <Field label="Bundesland" value={data.state} />
                            <Field label="Kreis" value={data.county} />
                        </dl>

                        {hasBoundary === false && (
                            <p className="mt-4 flex items-start gap-1.5 text-sm text-stone-500">
                                <Info size={14} className="mt-0.5 shrink-0" />
                                Für diesen Ort konnte keine Stadtfläche ermittelt werden – auf der Karte erscheint nur ein Pin.
                            </p>
                        )}

                        {alreadySaved ? (
                            <button
                                disabled
                                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-stone-100 px-6 py-3 text-sm font-medium text-stone-500 sm:w-auto"
                            >
                                <Check size={16} />
                                Bereits erkundet
                            </button>
                        ) : (
                            <button
                                onClick={() => onSave(data)}
                                className="mt-6 rounded-xl bg-stone-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-700 sm:w-auto"
                            >
                                Als erkundet markieren
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
