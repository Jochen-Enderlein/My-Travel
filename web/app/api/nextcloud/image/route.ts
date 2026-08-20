import { NextResponse } from "next/server";
import { fetchImage } from "@/features/nextcloud/server/webdav";
import type { NextcloudSettings, PhotoSource } from "@/features/nextcloud/types";

export async function POST(request: Request) {
    const { settings, path, thumbnail, source } = (await request.json()) as {
        settings: NextcloudSettings;
        path: string;
        thumbnail?: boolean;
        source?: PhotoSource;
    };

    try {
        const res = await fetchImage(settings, path, { thumbnail, source });
        return new NextResponse(res.body, {
            headers: { "Content-Type": res.headers.get("content-type") ?? "application/octet-stream" },
        });
    } catch {
        return NextResponse.json({ error: "Bild konnte nicht geladen werden." }, { status: 502 });
    }
}
