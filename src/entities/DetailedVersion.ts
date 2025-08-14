import { get } from "../core/requests";
import { ISODateString, VersionTypeMap } from "../types/Utils";

export interface IDownloadInfo {
    sha1: string;
    size: number;
    url: string;
}

export interface ILoggingDownloadInfo extends IDownloadInfo {
    id: string;
}

export class DownloadInfo implements IDownloadInfo {
    readonly sha1;
    readonly size;
    readonly url;

    constructor(data: IDownloadInfo) {
        this.sha1 = data.sha1;
        this.size = data.size;
        this.url = data.url;
    }

    public async getLinkedObject(): Promise<NodeJS.ReadableStream> {
        return get<NodeJS.ReadableStream>(this.url);
    }
}

export class LoggingDownloadInfo
    extends DownloadInfo
    implements ILoggingDownloadInfo
{
    readonly id: string;

    constructor(data: ILoggingDownloadInfo) {
        super(data);
        this.id = data.id;
    }
}

export interface IRule {
    action: "allow" | "disallow";
    os?: {
        name?: "osx" | "linux" | "windows";
        version?: string;
        arch?: string;
    };
    features?: {
        [feature: string]: boolean;
    };
}

export interface IArgumentRule {
    rules: IRule[];
    value: string | string[];
}

export interface ILibrary {
    name: string;
    downloads: {
        artifact?: IDownloadInfo;
        classifiers?: {
            [classifier: string]: IDownloadInfo;
        };
    };
    natives?: {
        [os: string]: string;
    };
    extract?: {
        exclude: string[];
    };
    rules?: IRule[];
}

export interface IDetailedVersion<
    T extends keyof VersionTypeMap = keyof VersionTypeMap
> {
    arguments?: {
        game: (string | IArgumentRule)[];
        jvm: (string | IArgumentRule)[];
    };
    minecraftArguments?: string;
    assetIndex: {
        id: `${number}`;
        sha1: string;
        size: number;
        totalSize: number;
        url: string;
    };
    assets: `${number}`;
    complianceLevel: 0 | 1;
    downloads: {
        client?: IDownloadInfo;
        server?: IDownloadInfo;
        client_mappings?: IDownloadInfo;
        server_mappings?: IDownloadInfo;
    };
    id: VersionTypeMap[T];
    javaVersion?: {
        component: string;
        majorVersion: number;
    };
    libraries: ILibrary[];
    logging?: {
        client?: {
            argument: string;
            file: ILoggingDownloadInfo;
            type: string;
        };
    };
    mainClass: string;
    minimumLauncherVersion: number;
    releaseTime: ISODateString;
    time: ISODateString;
    type: T;
}

export class DetailedVersion<
    T extends keyof VersionTypeMap = keyof VersionTypeMap
> implements IDetailedVersion
{
    readonly arguments?;
    readonly minecraftArguments?;
    readonly assetIndex;
    readonly assets;
    readonly complianceLevel;
    readonly downloads;
    readonly id;
    readonly javaVersion?;
    readonly libraries;
    readonly logging?;
    readonly mainClass;
    readonly minimumLauncherVersion;
    readonly releaseTime;
    readonly time;
    readonly type;

    constructor(data: IDetailedVersion<T>) {
        this.arguments = data.arguments;
        this.minecraftArguments = data.minecraftArguments;
        this.assetIndex = data.assetIndex;
        this.assets = data.assets;
        this.complianceLevel = data.complianceLevel;

        this.downloads = Object.fromEntries(
            Object.entries(data.downloads).map(([key, value]) => [
                key,
                value ? new DownloadInfo(value) : undefined,
            ])
        );

        this.id = data.id;
        this.javaVersion = data.javaVersion;

        this.libraries = data.libraries.map((lib) => ({
            ...lib,
            downloads: {
                artifact: lib.downloads.artifact
                    ? new DownloadInfo(lib.downloads.artifact)
                    : undefined,
                classifiers: lib.downloads.classifiers
                    ? Object.fromEntries(
                          Object.entries(lib.downloads.classifiers).map(
                              ([key, val]) => [key, new DownloadInfo(val)]
                          )
                      )
                    : undefined,
            },
        }));

        this.logging = data.logging
            ? {
                  client: data.logging.client
                      ? {
                            ...data.logging.client,
                            file: new LoggingDownloadInfo(
                                data.logging.client.file
                            ),
                        }
                      : undefined,
              }
            : undefined;

        this.mainClass = data.mainClass;
        this.minimumLauncherVersion = data.minimumLauncherVersion;
        this.releaseTime = data.releaseTime;
        this.time = data.time;
        this.type = data.type;
    }
}
