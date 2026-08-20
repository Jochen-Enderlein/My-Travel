import L from "leaflet";

// Leaflet's default marker icon references image paths relative to its CSS
// file, which breaks once the CSS/JS are bundled by Next.js. Point the
// default icon at the copies served from /public/leaflet instead.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: "/leaflet/marker-icon-2x.png",
    iconUrl: "/leaflet/marker-icon.png",
    shadowUrl: "/leaflet/marker-shadow.png",
});
