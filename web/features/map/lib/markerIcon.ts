import L from "leaflet";

const pinSvg = (fill: string) => `
<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
  <path d="M16 0C7.163 0 0 7.163 0 16c0 11 16 26 16 26s16-15 16-26C32 7.163 24.837 0 16 0z" fill="${fill}"/>
  <circle cx="16" cy="16" r="6" fill="white"/>
</svg>
`;

const createPinIcon = (fill: string) =>
    L.divIcon({
        html: pinSvg(fill),
        className: "",
        iconSize: [32, 42],
        iconAnchor: [16, 42],
        popupAnchor: [0, -38],
    });

// Saved places and "you are here" use the solid dark pin; a place that's
// selected but not yet confirmed uses a lighter tone to read as pending.
export const locationIcon = createPinIcon("#1c1917");
export const pendingIcon = createPinIcon("#a8a29e");

// A saved place's first photo, shown instead of the plain pin once the map
// is zoomed in close enough (see PHOTO_MARKER_MIN_ZOOM in Map.tsx).
export const createPhotoIcon = (url: string) =>
    L.divIcon({
        html: `<div class="photo-marker"><img src="${url}" alt="" /></div>`,
        className: "photo-marker-wrapper",
        iconSize: [44, 44],
        iconAnchor: [22, 44],
        popupAnchor: [0, -40],
    });
