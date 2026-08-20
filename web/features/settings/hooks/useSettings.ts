"use client"

import { useEffect, useState } from "react";
import type { NextcloudSettings } from "@/features/nextcloud";
import type { AppSettings } from "../types";

const DEFAULT_SETTINGS: AppSettings = { nextcloud: null };

// Persists to a JSON file on the server (via /api/settings) instead of the
// browser's storage. Note the Nextcloud app password still ends up in plain
// text — now in that file on disk rather than in the browser — so treat the
// server's filesystem access the same way you'd treat browser storage.
export const useSettings = () => {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        fetch("/api/settings")
            .then((res) => res.json())
            .then((data: AppSettings) => setSettings({ ...DEFAULT_SETTINGS, ...data }))
            .catch(() => {
                // Start with defaults if the server can't be reached.
            })
            .finally(() => setHydrated(true));
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        fetch("/api/settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(settings),
        }).catch(() => {
            // Best-effort persistence — the in-memory state is still correct.
        });
    }, [settings, hydrated]);

    const setNextcloud = (nextcloud: NextcloudSettings | null) => {
        setSettings((prev) => ({ ...prev, nextcloud }));
    };

    return { settings, setNextcloud };
};
