"use client"

import { Star } from "lucide-react";
import { useThumbnails } from "../hooks/useThumbnails";
import type { NextcloudSettings, PhotoRef } from "../types";

export const PlacePhotos = ({
    settings,
    photos,
    coverPhoto,
    onSelectCover,
}: {
    settings: NextcloudSettings;
    photos: PhotoRef[];
    coverPhoto?: string;
    onSelectCover?: (path: string) => void;
}) => {
    const urls = useThumbnails(settings, photos);

    if (photos.length === 0) return null;

    return (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {photos.map((photo) => {
                const isCover = photo.path === coverPhoto;
                return (
                    <button
                        key={photo.path}
                        type="button"
                        onClick={() => onSelectCover?.(photo.path)}
                        disabled={!onSelectCover}
                        aria-pressed={isCover}
                        className={`group relative aspect-square overflow-hidden rounded-xl border-2 transition-colors ${
                            isCover ? "border-stone-900" : "border-transparent"
                        }`}
                    >
                        {urls[photo.path] ? (
                            // eslint-disable-next-line @next/next/no-img-element -- blob: URLs aren't supported by next/image
                            <img src={urls[photo.path]} alt="" className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full w-full animate-pulse bg-stone-100" />
                        )}

                        {isCover && (
                            <div className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-stone-900 text-white">
                                <Star size={11} fill="currentColor" />
                            </div>
                        )}

                        {!isCover && onSelectCover && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/25 group-hover:opacity-100">
                                <span className="rounded-full bg-white/90 px-2 py-1 text-xs font-medium text-stone-700">
                                    Als Titelbild
                                </span>
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
    );
};
