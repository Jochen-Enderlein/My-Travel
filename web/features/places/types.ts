import type { PhotoRef } from "@/features/nextcloud";

export type Place = {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    continent?: string;
    state?: string;
    county?: string;
    createdAt: number;
    photos?: PhotoRef[];
    coverPhoto?: string;
};
