"use client"

import { Check, ChevronLeft, Folder, Image as ImageIcon, Loader2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useThumbnails } from "../hooks/useThumbnails";
import { listFolder, type WebdavEntry } from "../lib/webdav";
import type { NextcloudSettings, PhotoRef, PhotoSource } from "../types";

const isImage = (entry: WebdavEntry) => entry.contentType?.startsWith("image/") ?? false;

const SOURCE_TABS: { value: PhotoSource; label: string }[] = [
    { value: "files", label: "Dateien" },
    { value: "albums", label: "Alben" },
];

export const PhotoPickerDialog = ({
    settings,
    onClose,
    onConfirm,
}: {
    settings: NextcloudSettings;
    onClose: () => void;
    onConfirm: (photos: PhotoRef[]) => void;
}) => {
    const [source, setSource] = useState<PhotoSource>("files");
    const [path, setPath] = useState("/");
    const [entries, setEntries] = useState<WebdavEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selected, setSelected] = useState<Map<string, PhotoSource>>(new Map());

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        listFolder(settings, path, controller.signal, source)
            .then(setEntries)
            .catch((err) => {
                if (err.name !== "AbortError") {
                    setError(
                        source === "albums"
                            ? "Alben konnten nicht geladen werden — ist die Fotos-App auf deiner Nextcloud installiert?"
                            : "Ordner konnte nicht geladen werden."
                    );
                }
            })
            .finally(() => setLoading(false));
        return () => controller.abort();
    }, [path, settings, source]);

    const imagePhotos = useMemo(
        () => entries.filter(isImage).map((entry): PhotoRef => ({ path: entry.path, source })),
        [entries, source]
    );
    const thumbnails = useThumbnails(settings, imagePhotos);

    const switchSource = (next: PhotoSource) => {
        if (next === source) return;
        setSource(next);
        setPath("/");
    };

    const toggleSelect = (entryPath: string) => {
        setSelected((prev) => {
            const next = new Map(prev);
            if (next.has(entryPath)) next.delete(entryPath);
            else next.set(entryPath, source);
            return next;
        });
    };

    const goUp = () => {
        const parts = path.split("/").filter(Boolean);
        parts.pop();
        setPath(parts.length ? `/${parts.join("/")}/` : "/");
    };

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="flex h-[85vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-100 px-8 py-6">
                    <div className="flex min-w-0 items-center gap-3">
                        {path !== "/" && (
                            <button
                                onClick={goUp}
                                aria-label="Zurück"
                                className="shrink-0 rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                            >
                                <ChevronLeft size={20} />
                            </button>
                        )}
                        <p className="truncate text-lg font-semibold text-stone-900">{path === "/" ? "Nextcloud" : path}</p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Schließen"
                        className="shrink-0 rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex shrink-0 gap-1 border-b border-stone-100 px-8 pt-4">
                    {SOURCE_TABS.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => switchSource(tab.value)}
                            className={`rounded-t-lg border-b-2 px-3 pb-3 text-sm font-medium transition-colors ${
                                source === tab.value
                                    ? "border-stone-900 text-stone-900"
                                    : "border-transparent text-stone-400 hover:text-stone-600"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-6">
                    {loading && (
                        <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-400">
                            <Loader2 size={18} className="animate-spin" /> Lädt…
                        </div>
                    )}
                    {error && <p className="px-2 py-4 text-sm text-red-600">{error}</p>}

                    {!loading && !error && (
                        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                            {entries.map((entry) =>
                                entry.isFolder ? (
                                    <button
                                        key={entry.path}
                                        onClick={() => setPath(entry.path.endsWith("/") ? entry.path : `${entry.path}/`)}
                                        className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-stone-200 p-4 text-center transition-colors hover:bg-stone-50"
                                    >
                                        <Folder size={32} className="text-stone-400" />
                                        <span className="w-full truncate text-sm text-stone-600">{entry.name}</span>
                                    </button>
                                ) : isImage(entry) ? (
                                    <button
                                        key={entry.path}
                                        onClick={() => toggleSelect(entry.path)}
                                        className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border transition-colors ${
                                            selected.has(entry.path) ? "border-stone-900" : "border-stone-200 hover:border-stone-300"
                                        }`}
                                    >
                                        {thumbnails[entry.path] ? (
                                            // eslint-disable-next-line @next/next/no-img-element -- blob: URLs aren't supported by next/image
                                            <img src={thumbnails[entry.path]} alt="" className="absolute inset-0 h-full w-full object-cover" />
                                        ) : (
                                            <ImageIcon size={28} className="text-stone-300" />
                                        )}
                                        {selected.has(entry.path) && <div className="absolute inset-0 bg-stone-900/35" />}
                                        {selected.has(entry.path) && (
                                            <div className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-stone-900 text-white">
                                                <Check size={14} />
                                            </div>
                                        )}
                                        <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-2.5 py-2 text-left text-xs text-white">
                                            {entry.name}
                                        </span>
                                    </button>
                                ) : null
                            )}
                            {entries.length === 0 && (
                                <p className="col-span-full py-12 text-center text-sm text-stone-400">
                                    {source === "albums" ? "Keine Alben gefunden." : "Keine Dateien in diesem Ordner."}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex shrink-0 items-center justify-between border-t border-stone-100 px-8 py-5">
                    <p className="text-sm text-stone-500">{selected.size} ausgewählt</p>
                    <button
                        onClick={() => onConfirm(Array.from(selected, ([path, src]) => ({ path, source: src })))}
                        disabled={selected.size === 0}
                        className="rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {selected.size > 0 ? `${selected.size} hinzufügen` : "Hinzufügen"}
                    </button>
                </div>
            </div>
        </div>
    );
};
