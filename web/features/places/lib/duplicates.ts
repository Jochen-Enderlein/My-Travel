import type { Place } from "../types";

// Two places count as "the same" if they resolve to the same city + country
// — coordinates from a map click can differ by a few meters for what a user
// considers one visit, so matching on the resolved name is more forgiving.
export const isSamePlace = (a: { name: string; country?: string }, b: { name: string; country?: string }) =>
    a.name.trim().toLowerCase() === b.name.trim().toLowerCase() &&
    (a.country ?? "").trim().toLowerCase() === (b.country ?? "").trim().toLowerCase();

export const findDuplicate = (places: Place[], candidate: { name: string; country?: string }) =>
    places.find((place) => isSamePlace(place, candidate));
