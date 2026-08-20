"use client"

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { PhotoPickerDialog, PlacePhotos, PlaceThumbnail, type NextcloudSettings, type PhotoRef } from "@/features/nextcloud";
import { getCoverPhoto } from "../lib/coverPhoto";
import type { Place } from "../types";

const Field = ({ label, value }: { label: string; value?: string }) => (
    <div>
        <dt className="text-xs text-stone-400">{label}</dt>
        <dd className="mt-1 text-base font-medium text-stone-700">{value ?? "—"}</dd>
    </div>
);

export const PlaceDetailsDialog = ({
    place,
    nextcloud,
    onClose,
    onAddPhotos,
    onSelectCover,
}: {
    place: Place;
    nextcloud: NextcloudSettings | null;
    onClose: () => void;
    onAddPhotos: (placeId: string, photos: PhotoRef[]) => void;
    onSelectCover: (placeId: string, photoPath: string) => void;
}) => {
    const [pickerOpen, setPickerOpen] = useState(false);
    const coverPhoto = getCoverPhoto(place);

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-100 px-8 py-6">
                    <div className="flex min-w-0 items-center gap-4">
                        <PlaceThumbnail settings={nextcloud} photo={coverPhoto} size={44} />
                        <p className="truncate text-lg font-semibold text-stone-900">{place.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Schließen"
                        className="shrink-0 rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-8">
                    <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
                        <Field label="Land" value={place.country} />
                        <Field label="Kontinent" value={place.continent} />
                        <Field label="Bundesland" value={place.state} />
                        <Field label="Kreis" value={place.county} />
                    </dl>

                    <div className="mt-8">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-stone-600">Fotos</p>
                            {nextcloud && (
                                <button
                                    onClick={() => setPickerOpen(true)}
                                    className="flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
                                >
                                    <ImagePlus size={16} />
                                    Hinzufügen
                                </button>
                            )}
                        </div>

                        <div className="mt-3">
                            {!nextcloud && (
                                <p className="text-sm text-stone-400">
                                    Verbinde Nextcloud in den Einstellungen, um Fotos zu diesem Ort hinzuzufügen.
                                </p>
                            )}
                            {nextcloud && (!place.photos || place.photos.length === 0) && (
                                <p className="text-sm text-stone-400">Noch keine Fotos für diesen Ort.</p>
                            )}
                            {nextcloud && place.photos && place.photos.length > 0 && (
                                <>
                                    <p className="mb-2 text-xs text-stone-400">Klicke ein Foto an, um es als Titelbild festzulegen.</p>
                                    <PlacePhotos
                                        settings={nextcloud}
                                        photos={place.photos}
                                        coverPhoto={coverPhoto?.path}
                                        onSelectCover={(path) => onSelectCover(place.id, path)}
                                    />
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {pickerOpen && nextcloud && (
                <PhotoPickerDialog
                    settings={nextcloud}
                    onClose={() => setPickerOpen(false)}
                    onConfirm={(photos) => {
                        onAddPhotos(place.id, photos);
                        setPickerOpen(false);
                    }}
                />
            )}
        </div>
    );
};
