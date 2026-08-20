"use client"

import { Globe, Info, MapPinCheck, PanelLeftClose, Plus, Search, Settings, X } from "lucide-react"
import { useMemo, useState } from "react"
import { TOTAL_COUNTRIES } from "@/features/map"
import { PlaceThumbnail, type NextcloudSettings } from "@/features/nextcloud"
import { getCoverPhoto, type Place } from "@/features/places"

type SidebarProps = {
    open: boolean
    isDesktop: boolean
    animate: boolean
    onToggle: () => void
    picking: boolean
    onAddPlaceClick: () => void
    places: Place[]
    onRemovePlace: (id: string) => void
    onNavigateToPlace: (place: Place) => void
    onOpenSettings: () => void
    onOpenPlaceDetails: (placeId: string) => void
    nextcloud: NextcloudSettings | null
}

const groupByContinentAndCountry = (places: Place[]) => {
    const byContinent = new Map<string, Map<string, Place[]>>()

    for (const place of places) {
        const continent = place.continent ?? "Unbekannt"
        const country = place.country ?? "Unbekannt"
        if (!byContinent.has(continent)) byContinent.set(continent, new Map())
        const byCountry = byContinent.get(continent)!
        if (!byCountry.has(country)) byCountry.set(country, [])
        byCountry.get(country)!.push(place)
    }

    return [...byContinent.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([continent, byCountry]) => ({
            continent,
            countries: [...byCountry.entries()]
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([country, countryPlaces]) => ({ country, places: countryPlaces })),
        }))
}

export const Sidebar = ({
    open,
    isDesktop,
    animate,
    onToggle,
    picking,
    onAddPlaceClick,
    places,
    onRemovePlace,
    onNavigateToPlace,
    onOpenSettings,
    onOpenPlaceDetails,
    nextcloud,
}: SidebarProps) => {
    const [query, setQuery] = useState("")
    const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null)

    const filteredPlaces = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return places
        return places.filter((place) =>
            [place.name, place.country, place.continent].some((value) => value?.toLowerCase().includes(q))
        )
    }, [places, query])

    const groupedPlaces = useMemo(() => groupByContinentAndCountry(filteredPlaces), [filteredPlaces])

    const stats = useMemo(() => {
        const countries = new Set(places.map((place) => place.country).filter(Boolean))
        const percentage = TOTAL_COUNTRIES > 0 ? (countries.size / TOTAL_COUNTRIES) * 100 : 0
        return { countryCount: countries.size, percentage }
    }, [places])

    const formatPercentage = (value: number) => {
        if (value === 0) return "0%"
        if (value < 1) return `${value.toFixed(1)}%`
        return `${Math.round(value)}%`
    }


    const width = open ? (isDesktop ? "23rem" : "min(21rem, 85vw)") : "0rem"

    return (
        <aside
            className={`z-[1200] flex min-w-0 shrink-0 flex-col overflow-hidden bg-white ${
                animate ? "transition-[width] duration-300 ease-in-out" : ""
            } ${isDesktop ? "relative border-r border-stone-200" : "absolute inset-y-0 left-0 shadow-xl"}`}
            style={{ width }}
        >
            {/* w-92 pins the inner column to the open width so nothing reflows while collapsing */}
            <div className="flex h-full w-92 max-w-full flex-col">
                {/* pt-6 puts the button's top edge at y=24, matching the map overlay controls */}
                <div className="flex items-center gap-3 px-5 pt-6 pb-5">
                    <button
                        onClick={onToggle}
                        aria-label="Sidebar einklappen"
                        className="shrink-0 rounded-lg bg-stone-900 p-2 text-white transition-colors hover:bg-stone-700"
                    >
                        <PanelLeftClose size={20} />
                    </button>
                    <p className="flex-1 truncate text-xl font-bold text-stone-900">My Travel</p>
                    <button
                        onClick={onOpenSettings}
                        aria-label="Einstellungen"
                        className="shrink-0 rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                    >
                        <Settings size={18} />
                    </button>
                </div>

                <div className="flex min-h-0 flex-1 flex-col px-5 pb-5">
                    {places.length > 0 && (
                        <div className="mb-4 flex shrink-0 items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                            <Globe size={16} className="shrink-0 text-stone-400" />
                            <p className="text-sm text-stone-600">
                                <span className="font-semibold text-stone-900">{stats.countryCount}</span>{" "}
                                {stats.countryCount === 1 ? "Land" : "Länder"} ·{" "}
                                <span className="font-semibold text-stone-900">{formatPercentage(stats.percentage)}</span> der Welt
                                erkundet
                            </p>
                        </div>
                    )}

                    <label className="flex shrink-0 items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                        <Search size={16} className="shrink-0 text-stone-400" />
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Orte oder Städte durchsuchen…"
                            className="w-full min-w-0 bg-transparent text-sm text-stone-700 outline-none placeholder:text-stone-400"
                        />
                    </label>

                    {places.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center text-center">
                            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-stone-100">
                                <MapPinCheck className="text-stone-400" />
                            </div>
                            <p className="font-semibold text-stone-900">Noch keine Orte erkundet</p>
                            <p className="mt-1 text-sm text-stone-500">
                                Tippe auf die Karte oder nutze die Suche, um deinen ersten Ort als „erkundet“ zu markieren.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto">
                            {groupedPlaces.map((group) => (
                                <div key={group.continent}>
                                    <h3 className="px-1 text-xs font-semibold tracking-wide text-stone-400 uppercase">
                                        {group.continent}
                                    </h3>
                                    <div className="mt-2 space-y-3">
                                        {group.countries.map((countryGroup) => (
                                            <div key={countryGroup.country}>
                                                <h4 className="px-1 text-xs font-medium text-stone-500">{countryGroup.country}</h4>
                                                <ul className="mt-1.5 space-y-1.5">
                                                    {countryGroup.places.map((place) => (
                                                        <li key={place.id}>
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={() => onNavigateToPlace(place)}
                                                                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-stone-200 px-3 py-2.5 text-left transition-colors hover:bg-stone-50"
                                                                >
                                                                                    <PlaceThumbnail settings={nextcloud} photo={getCoverPhoto(place)} size={36} />
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="truncate text-sm font-medium text-stone-900">{place.name}</p>
                                                                        <p className="truncate text-xs text-stone-500">{place.county ?? place.state ?? "—"}</p>
                                                                    </div>
                                                                </button>
                                                                <button
                                                                    onClick={() => onOpenPlaceDetails(place.id)}
                                                                    aria-label={`Details zu ${place.name} anzeigen`}
                                                                    className="shrink-0 rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                                                                >
                                                                    <Info size={14} />
                                                                </button>
                                                                {confirmRemoveId === place.id ? (
                                                                    <div className="flex shrink-0 items-center gap-1">
                                                                        <button
                                                                            onClick={() => {
                                                                                onRemovePlace(place.id)
                                                                                setConfirmRemoveId(null)
                                                                            }}
                                                                            className="rounded-lg bg-red-50 px-2 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-100"
                                                                        >
                                                                            Entfernen
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setConfirmRemoveId(null)}
                                                                            aria-label="Abbrechen"
                                                                            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                                                                        >
                                                                            <X size={14} />
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => setConfirmRemoveId(place.id)}
                                                                        aria-label={`${place.name} entfernen`}
                                                                        className="shrink-0 rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <button
                        onClick={onAddPlaceClick}
                        className={`mt-4 flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
                            picking ? "bg-stone-600 hover:bg-stone-500" : "bg-stone-900 hover:bg-stone-700"
                        }`}
                    >
                        {picking ? <X size={16} /> : <Plus size={16} />}
                        {picking ? "Auswahl abbrechen" : "Ort hinzufügen"}
                    </button>
                </div>
            </div>
        </aside>
    )
}
