import type { NextcloudSettings, PhotoSource } from "../types";

export type WebdavEntry = {
    path: string;
    name: string;
    isFolder: boolean;
    contentType?: string;
};

// Talks to our own /api/nextcloud/* route handlers, never directly to the
// user's Nextcloud instance — that keeps this a same-origin request from the
// browser's point of view, so it isn't subject to CORS. The route handler
// does the actual server-to-server call to Nextcloud.
export const listFolder = async (
    settings: NextcloudSettings,
    path: string,
    signal?: AbortSignal,
    source: PhotoSource = "files"
): Promise<WebdavEntry[]> => {
    const res = await fetch("/api/nextcloud/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, path, source }),
        signal,
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Nextcloud-Anfrage fehlgeschlagen");
    return json.entries;
};

export const testConnection = async (settings: NextcloudSettings): Promise<boolean> => {
    try {
        await listFolder(settings, "/");
        return true;
    } catch {
        return false;
    }
};

export const fetchImageBlobUrl = async (
    settings: NextcloudSettings,
    path: string,
    signal?: AbortSignal,
    options?: { thumbnail?: boolean; source?: PhotoSource }
): Promise<string> => {
    const res = await fetch("/api/nextcloud/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, path, thumbnail: options?.thumbnail, source: options?.source }),
        signal,
    });
    if (!res.ok) throw new Error("Bild konnte nicht geladen werden");
    const blob = await res.blob();
    return URL.createObjectURL(blob);
};
