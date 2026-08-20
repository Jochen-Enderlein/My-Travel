"use client"

import { MapPin } from "lucide-react";
import { useMemo } from "react";
import { useThumbnails } from "../hooks/useThumbnails";
import type { NextcloudSettings, PhotoRef } from "../types";

const EMPTY_SETTINGS: NextcloudSettings = { baseUrl: "", username: "", appPassword: "" };

// A place's avatar: its cover photo once loaded, a plain pin icon otherwise
// (no Nextcloud connected, no photos yet, or still loading).
export const PlaceThumbnail = ({
    settings,
    photo,
    size = 36,
}: {
    settings: NextcloudSettings | null;
    photo?: PhotoRef;
    size?: number;
}) => {
    const photos = useMemo(() => (settings && photo ? [photo] : []), [settings, photo]);
    const urls = useThumbnails(settings ?? EMPTY_SETTINGS, photos);
    const url = photo ? urls[photo.path] : undefined;

    if (url) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- blob: URLs aren't supported by next/image
            <img
                src={url}
                alt=""
                style={{ width: size, height: size }}
                className="shrink-0 rounded-full object-cover"
            />
        );
    }

    return (
        <div
            style={{ width: size, height: size }}
            className="flex shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-500"
        >
            <MapPin size={size * 0.44} />
        </div>
    );
};
