import { NextResponse } from "next/server";
import { readJsonFile, writeJsonFile } from "@/lib/server/jsonStore";
import type { AppSettings } from "@/features/settings";

const FILE = "settings.json";
const DEFAULT_SETTINGS: AppSettings = { nextcloud: null };

export async function GET() {
    const settings = await readJsonFile<AppSettings>(FILE, DEFAULT_SETTINGS);
    return NextResponse.json(settings);
}

export async function PUT(request: Request) {
    const settings = (await request.json()) as AppSettings;
    await writeJsonFile(FILE, settings);
    return NextResponse.json({ ok: true });
}
