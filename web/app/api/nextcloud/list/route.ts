import { NextResponse } from "next/server";
import { listFolder } from "@/features/nextcloud/server/webdav";
import type { NextcloudSettings, PhotoSource } from "@/features/nextcloud/types";

export async function POST(request: Request) {
    const { settings, path, source } = (await request.json()) as {
        settings: NextcloudSettings;
        path: string;
        source?: PhotoSource;
    };

    try {
        const entries = await listFolder(settings, path, source);
        return NextResponse.json({ entries });
    } catch {
        const message =
            source === "albums"
                ? "Alben konnten nicht geladen werden — ist die Fotos-App auf deiner Nextcloud installiert?"
                : "Nextcloud-Verbindung fehlgeschlagen.";
        return NextResponse.json({ error: message }, { status: 502 });
    }
}
