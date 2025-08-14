import { Endpoint } from "../core/Endpoint.enum";
import { get } from "../core/requests";
import { ReleaseId, SnapshotId } from "../types/Utils";
import { LauncherVersion } from "./Version";

export interface ILauncherLatestVersion {
    release: ReleaseId;
    snapshot: SnapshotId;
}

export interface ILauncherVersionsManifest {
    latest: ILauncherLatestVersion;
    versions: LauncherVersion[];
}

export class LauncherMeta {
    public async getVersions(): Promise<ILauncherVersionsManifest> {
        const data = await get<{
            latest: ILauncherLatestVersion;
            versions: any[];
        }>(Endpoint.VERSION_MANIFEST);

        return {
            latest: data.latest,
            versions: data.versions.map((v) => new LauncherVersion(v)),
        };
    }
}
