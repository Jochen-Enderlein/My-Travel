import type { PhotoRef } from "@/features/nextcloud";
import type { Place } from "../types";

// The user can pick an explicit cover photo; falls back to the first photo
// added for a place that hasn't had one chosen yet.
export const getCoverPhoto = (place: Place): PhotoRef | undefined => {
    const photos = place.photos ?? [];
    if (place.coverPhoto) {
        const match = photos.find((photo) => photo.path === place.coverPhoto);
        if (match) return match;
    }
    return photos[0];
};
