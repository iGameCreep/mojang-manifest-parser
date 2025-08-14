import { get } from "../core/requests";
import { ISODateString, VersionTypeMap } from "../types/Utils";
import { DetailedVersion, IDetailedVersion } from "./DetailedVersion";

export interface ILauncherVersion<
    T extends keyof VersionTypeMap = keyof VersionTypeMap
> {
    id: VersionTypeMap[T];
    type: T;
    url: string;
    time: ISODateString;
    releaseTime: ISODateString;
    sha1: string;
    /**
     * If 0, the launcher warns the user about this version
     * not being recent enough to support the latest player safety features.
     * Its value is 1 otherwise.
     */
    complianceLevel: 0 | 1;
}

export class LauncherVersion<
    T extends keyof VersionTypeMap = keyof VersionTypeMap
> implements ILauncherVersion<T>
{
    readonly id;
    readonly type;
    readonly url;
    readonly time;
    readonly releaseTime;
    readonly sha1;
    readonly complianceLevel;

    constructor(data: ILauncherVersion<T>) {
        this.id = data.id;
        this.type = data.type;
        this.url = data.url;
        this.time = data.time;
        this.releaseTime = data.releaseTime;
        this.sha1 = data.sha1;
        this.complianceLevel = data.complianceLevel;
    }

    public getDate(): Date {
        return new Date(Date.parse(this.time));
    }

    public getReleaseDate(): Date {
        return new Date(Date.parse(this.releaseTime));
    }

    public async getDetails(): Promise<DetailedVersion> {
        const data = await get<IDetailedVersion>(this.url);
        return new DetailedVersion(data);
    }
}
