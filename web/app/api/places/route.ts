import { NextResponse } from "next/server";
import { readJsonFile, writeJsonFile } from "@/lib/server/jsonStore";
import type { Place } from "@/features/places";

const FILE = "places.json";

export async function GET() {
    const places = await readJsonFile<Place[]>(FILE, []);
    return NextResponse.json(places);
}

export async function PUT(request: Request) {
    const places = (await request.json()) as Place[];
    await writeJsonFile(FILE, places);
    return NextResponse.json({ ok: true });
}
