import { describe, it, expect, vi } from "vitest";
import {
    DetailedVersion,
    DownloadInfo,
    IDetailedVersion,
    LoggingDownloadInfo,
} from "./DetailedVersion";
import * as requests from "../core/requests";

describe("DetailedVersion", () => {
    const baseData: IDetailedVersion<"release"> = {
        assetIndex: {
            id: "1",
            sha1: "abc123",
            size: 100,
            totalSize: 200,
            url: "https://example.com/assetIndex.json",
        },
        assets: "1",
        complianceLevel: 1,
        downloads: {
            client: {
                sha1: "client123",
                size: 123,
                url: "https://example.com/client.jar",
            },
            server: {
                sha1: "server123",
                size: 456,
                url: "https://example.com/server.jar",
            },
        },
        id: "1.21.0",
        libraries: [
            {
                name: "test-lib",
                downloads: {
                    artifact: {
                        sha1: "lib123",
                        size: 42,
                        url: "https://example.com/lib.jar",
                    },
                },
            },
        ],
        mainClass: "net.minecraft.client.main.Main",
        minimumLauncherVersion: 21,
        releaseTime: "2025-07-17T12:04:02+00:00",
        time: "2025-07-17T12:04:02+00:00",
        type: "release",
    };

    it("should construct with required properties", () => {
        const detailed = new DetailedVersion(baseData);

        expect(detailed.id).toBe(baseData.id);
        expect(detailed.type).toBe("release");
        expect(detailed.mainClass).toBe(baseData.mainClass);
        expect(detailed.libraries).toHaveLength(1);
        expect(detailed.downloads.client?.url).toBe(
            baseData.downloads.client?.url
        );
    });

    it("should handle optional arguments and minecraftArguments", () => {
        const dataWithArgs: IDetailedVersion<"release"> = {
            ...baseData,
            arguments: {
                game: ["--username", "${auth_player_name}"],
                jvm: ["-Xmx2G"],
            },
            minecraftArguments: "--username ${auth_player_name}",
        };

        const detailed = new DetailedVersion(dataWithArgs);
        expect(detailed.arguments?.game).toContain("--username");
        expect(detailed.minecraftArguments).toBe(
            "--username ${auth_player_name}"
        );
    });

    it("should handle optional javaVersion and logging", () => {
        const dataWithExtras: IDetailedVersion<"release"> = {
            ...baseData,
            javaVersion: {
                component: "java-runtime-gamma",
                majorVersion: 21,
            },
            logging: {
                client: {
                    argument: "-Dlog4j.configurationFile=${path}",
                    file: {
                        id: "client-log.xml",
                        sha1: "log123",
                        size: 50,
                        url: "https://example.com/client-log.xml",
                    },
                    type: "log4j2-xml",
                },
            },
        };

        const detailed = new DetailedVersion(dataWithExtras);
        expect(detailed.javaVersion?.majorVersion).toBe(21);
        expect(detailed.logging?.client?.file).toBeInstanceOf(
            LoggingDownloadInfo
        );
        expect(detailed.logging?.client?.file.id).toBe("client-log.xml");
    });

    it("should copy nested library rules if provided", () => {
        const dataWithRules: IDetailedVersion<"release"> = {
            ...baseData,
            libraries: [
                {
                    name: "conditional-lib",
                    downloads: {
                        artifact: {
                            sha1: "cond123",
                            size: 12,
                            url: "https://example.com/cond.jar",
                        },
                    },
                    rules: [
                        {
                            action: "allow",
                            os: { name: "windows" },
                        },
                    ],
                },
            ],
        };

        const detailed = new DetailedVersion(dataWithRules);
        expect(detailed.libraries[0].rules?.[0].os?.name).toBe("windows");
    });
});

describe("DownloadInfo", () => {
    it("should construct and retain properties", () => {
        const data = { sha1: "abc", size: 10, url: "https://example.com/file" };
        const info = new DownloadInfo(data);

        expect(info.sha1).toBe("abc");
        expect(info.size).toBe(10);
        expect(info.url).toBe("https://example.com/file");
    });

    it("getLinkedObject() should call requests.get with url", async () => {
        const data = { sha1: "abc", size: 10, url: "https://example.com/file" };
        const info = new DownloadInfo(data);

        const fakeStream = {} as ReadableStream;
        vi.spyOn(requests, "get").mockResolvedValueOnce(fakeStream);

        const result = await info.getLinkedObject();

        expect(requests.get).toHaveBeenCalledWith(data.url);
        expect(result).toBe(fakeStream);
    });
});

describe("LoggingDownloadInfo", () => {
    it("should extend DownloadInfo and keep id", () => {
        const data = {
            id: "log-1",
            sha1: "xyz",
            size: 20,
            url: "https://example.com/log",
        };
        const loggingInfo = new LoggingDownloadInfo(data);

        expect(loggingInfo).toBeInstanceOf(DownloadInfo);
        expect(loggingInfo.id).toBe("log-1");
        expect(loggingInfo.url).toBe(data.url);
    });
});
