"use client"

import { Cloud, Loader2, X } from "lucide-react";
import { useState } from "react";
import { testConnection, type NextcloudSettings } from "@/features/nextcloud";

export const SettingsDialog = ({
    onClose,
    nextcloud,
    onSaveNextcloud,
}: {
    onClose: () => void;
    nextcloud: NextcloudSettings | null;
    onSaveNextcloud: (settings: NextcloudSettings | null) => void;
}) => {
    const [baseUrl, setBaseUrl] = useState(nextcloud?.baseUrl ?? "");
    const [username, setUsername] = useState(nextcloud?.username ?? "");
    const [appPassword, setAppPassword] = useState(nextcloud?.appPassword ?? "");
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<"success" | "error" | null>(null);

    const handleConnect = async () => {
        const candidate: NextcloudSettings = {
            baseUrl: baseUrl.trim().replace(/\/$/, ""),
            username: username.trim(),
            appPassword,
        };
        setTesting(true);
        setTestResult(null);
        const ok = await testConnection(candidate);
        setTesting(false);
        setTestResult(ok ? "success" : "error");
        if (ok) onSaveNextcloud(candidate);
    };

    const handleDisconnect = () => {
        onSaveNextcloud(null);
        setBaseUrl("");
        setUsername("");
        setAppPassword("");
        setTestResult(null);
    };

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
                <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-8 py-6">
                    <p className="text-lg font-semibold text-stone-900">Einstellungen</p>
                    <button
                        onClick={onClose}
                        aria-label="Schließen"
                        className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-8">
                    <div className="flex items-center gap-2.5">
                        <Cloud size={20} className="text-stone-400" />
                        <p className="text-base font-semibold text-stone-900">Nextcloud</p>
                    </div>
                    <p className="mt-1.5 text-sm text-stone-500">
                        Verbinde deine eigene Nextcloud-Instanz, um Fotos zu einem erkundeten Ort hinzuzufügen.
                    </p>

                    <div className="mt-6 space-y-5">
                        <label className="block">
                            <span className="text-sm font-medium text-stone-600">Server-URL</span>
                            <input
                                value={baseUrl}
                                onChange={(e) => setBaseUrl(e.target.value)}
                                placeholder="https://cloud.example.com"
                                className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-700 outline-none focus:border-stone-400"
                            />
                        </label>
                        <label className="block">
                            <span className="text-sm font-medium text-stone-600">Benutzername</span>
                            <input
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-700 outline-none focus:border-stone-400"
                            />
                        </label>
                        <label className="block">
                            <span className="text-sm font-medium text-stone-600">App-Passwort</span>
                            <input
                                type="password"
                                value={appPassword}
                                onChange={(e) => setAppPassword(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-700 outline-none focus:border-stone-400"
                            />
                            <span className="mt-1.5 block text-xs text-stone-400">
                                Erstelle unter Einstellungen → Sicherheit in deiner Nextcloud ein App-Passwort, statt dein
                                Hauptpasswort zu verwenden.
                            </span>
                        </label>
                    </div>

                    {testResult === "error" && (
                        <p className="mt-4 text-sm text-red-600">
                            Verbindung fehlgeschlagen. Prüfe Server-URL, Benutzername und App-Passwort.
                        </p>
                    )}
                    {testResult === "success" && <p className="mt-4 text-sm text-emerald-700">Verbunden.</p>}

                    <div className="mt-6 flex gap-3">
                        <button
                            onClick={handleConnect}
                            disabled={testing || !baseUrl || !username || !appPassword}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {testing && <Loader2 size={16} className="animate-spin" />}
                            Verbinden
                        </button>
                        {nextcloud && (
                            <button
                                onClick={handleDisconnect}
                                className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
                            >
                                Trennen
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
