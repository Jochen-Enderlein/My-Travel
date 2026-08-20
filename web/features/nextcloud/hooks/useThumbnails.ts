"use client"

import { useEffect, useState } from "react";
import { fetchImageBlobUrl } from "../lib/webdav";
import type { NextcloudSettings, PhotoRef } from "../types";

// Loads small preview thumbnails (not full images) for a set of photos,
// keyed by path, cleaning up blob URLs when the list changes or the
// component unmounts.
export const useThumbnails = (settings: NextcloudSettings, photos: PhotoRef[]) => {
    const [urls, setUrls] = useState<Record<string, string>>({});

    useEffect(() => {
        const controller = new AbortController();
        const objectUrls: string[] = [];

        (async () => {
            for (const photo of photos) {
                try {
                    const url = await fetchImageBlobUrl(settings, photo.path, controller.signal, {
                        thumbnail: true,
                        source: photo.source,
                    });
                    objectUrls.push(url);
                    setUrls((prev) => ({ ...prev, [photo.path]: url }));
                } catch {
                    // Thumbnail just won't render for this file.
                }
            }
        })();

        return () => {
            controller.abort();
            objectUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [settings, photos]);

    return urls;
};
