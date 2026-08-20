import { DOMParser } from "@xmldom/xmldom";
import type { NextcloudSettings, PhotoSource } from "../types";

export type WebdavEntry = {
    path: string;
    name: string;
    isFolder: boolean;
    contentType?: string;
};

const authHeader = (settings: NextcloudSettings) => "Basic " + btoa(`${settings.username}:${settings.appPassword}`);

const davRoot = (settings: NextcloudSettings) =>
    `${settings.baseUrl.replace(/\/$/, "")}/remote.php/dav/files/${encodeURIComponent(settings.username)}`;

// Nextcloud Photos exposes the user's albums as their own WebDAV collection,
// separate from the regular file tree — browsing/GETing through this root
// resolves album entries (which may point anywhere in the user's files) to
// their actual content.
const albumsRoot = (settings: NextcloudSettings) =>
    `${settings.baseUrl.replace(/\/$/, "")}/remote.php/dav/photos/${encodeURIComponent(settings.username)}/albums`;

const rootFor = (settings: NextcloudSettings, source: PhotoSource) =>
    source === "albums" ? albumsRoot(settings) : davRoot(settings);

const PROPFIND_BODY = `<?xml version="1.0"?>
<d:propfind xmlns:d="DAV:">
  <d:prop>
    <d:resourcetype/>
    <d:getcontenttype/>
  </d:prop>
</d:propfind>`;

// Server-side counterpart of the old client-side WebDAV calls — runs on our
// own Next.js server so the request to the user's Nextcloud is server-to-
// server and never subject to the browser's CORS restrictions.
export const listFolder = async (
    settings: NextcloudSettings,
    path: string,
    source: PhotoSource = "files"
): Promise<WebdavEntry[]> => {
    const root = rootFor(settings, source);
    const url = `${root}${path}`;
    const res = await fetch(url, {
        method: "PROPFIND",
        headers: {
            Authorization: authHeader(settings),
            Depth: "1",
            "Content-Type": "application/xml",
        },
        body: PROPFIND_BODY,
    });

    if (!res.ok) throw new Error(`Nextcloud-Anfrage fehlgeschlagen (${res.status})`);

    const text = await res.text();
    const doc = new DOMParser().parseFromString(text, "application/xml");
    const responses = Array.from(doc.getElementsByTagNameNS("DAV:", "response"));
    const rootPath = new URL(root).pathname.replace(/\/$/, "");

    const entries: WebdavEntry[] = [];
    for (const response of responses) {
        const hrefEl = response.getElementsByTagNameNS("DAV:", "href")[0];
        if (!hrefEl?.textContent) continue;
        const href = decodeURIComponent(hrefEl.textContent);
        const relativePath = href.startsWith(rootPath) ? href.slice(rootPath.length) : href;
        if (relativePath.replace(/\/$/, "") === path.replace(/\/$/, "")) continue; // skip the folder itself

        const isFolder = response.getElementsByTagNameNS("DAV:", "collection").length > 0;
        const contentTypeEl = response.getElementsByTagNameNS("DAV:", "getcontenttype")[0];
        const name = relativePath.replace(/\/$/, "").split("/").pop() ?? "";
        if (!name) continue;

        entries.push({
            path: relativePath,
            name,
            isFolder,
            contentType: contentTypeEl?.textContent ?? undefined,
        });
    }

    return entries.sort((a, b) => (a.isFolder === b.isFolder ? a.name.localeCompare(b.name) : a.isFolder ? -1 : 1));
};

// Requests a small server-generated preview via Nextcloud's preview API
// instead of the full file — much faster for a grid of thumbnails. Only
// applies to the regular files root: the preview endpoint takes a files-tree
// path, which an album path isn't, so album photos fall back straight to the
// full image via their own root.
export const fetchImage = async (
    settings: NextcloudSettings,
    path: string,
    options?: { thumbnail?: boolean; source?: PhotoSource }
): Promise<Response> => {
    const source = options?.source ?? "files";

    if (options?.thumbnail && source === "files") {
        const previewUrl = `${settings.baseUrl.replace(/\/$/, "")}/index.php/core/preview.png?file=${encodeURIComponent(
            path
        )}&x=256&y=256&a=1`;
        const previewRes = await fetch(previewUrl, { headers: { Authorization: authHeader(settings) } });
        if (previewRes.ok) return previewRes;
    }

    const url = `${rootFor(settings, source)}${path}`;
    const res = await fetch(url, { headers: { Authorization: authHeader(settings) } });
    if (!res.ok) throw new Error(`Bild konnte nicht geladen werden (${res.status})`);
    return res;
};
