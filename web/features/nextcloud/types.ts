export type NextcloudSettings = {
    baseUrl: string;
    username: string;
    appPassword: string;
};

// "files" = the user's regular file tree (remote.php/dav/files/...).
// "albums" = Nextcloud Photos' virtual album collections
// (remote.php/dav/photos/.../albums/...) — paths from here don't map to a
// real files-tree location, so callers must remember which root a path came
// from to fetch it again later.
export type PhotoSource = "files" | "albums";

export type PhotoRef = {
    path: string;
    source: PhotoSource;
};
