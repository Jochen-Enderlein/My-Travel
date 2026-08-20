import { promises as fs } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

// Simple whole-file JSON persistence — reads/writes the full value each
// time, mirroring how the client used to read/write localStorage in one go.
// Fine for a single-user, personal app; not built for concurrent writers.
export const readJsonFile = async <T>(filename: string, fallback: T): Promise<T> => {
    try {
        const raw = await fs.readFile(path.join(DATA_DIR, filename), "utf-8");
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
};

export const writeJsonFile = async <T>(filename: string, data: T): Promise<void> => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2), "utf-8");
};
