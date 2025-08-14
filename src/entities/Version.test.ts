import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { LauncherVersion, ILauncherVersion } from "./Version";
import { DetailedVersion, IDetailedVersion } from "./DetailedVersion";
import * as requests from "../core/requests";

const mockVersionData: ILauncherVersion<"release"> = {
    id: "1.21.8",
    type: "release",
    url: "https://example.com/1.21.8.json",
    time: "2025-08-12T06:46:43+00:00",
    releaseTime: "2025-07-17T12:04:02+00:00",
    sha1: "abcdef123456",
    complianceLevel: 1,
};

describe("LauncherVersion", () => {
    let version: LauncherVersion<"release">;

    beforeEach(() => {
        version = new LauncherVersion(mockVersionData);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should construct with correct properties", () => {
        expect(version).toMatchObject(mockVersionData);
    });

    it("getDate() should return correct Date object", () => {
        const date = version.getDate();
        expect(date).toBeInstanceOf(Date);
        expect(date.getTime()).toBe(Date.parse(mockVersionData.time));
    });

    it("getReleaseDate() should return correct Date object", () => {
        const date = version.getReleaseDate();
        expect(date).toBeInstanceOf(Date);
        expect(date.getTime()).toBe(Date.parse(mockVersionData.releaseTime));
    });

    it("getDetails() should fetch and return DetailedVersion", async () => {
        const mockDetailedData: IDetailedVersion<"release"> = {
            id: "1.21.8",
            type: "release",
            time: mockVersionData.time,
            releaseTime: mockVersionData.releaseTime,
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
            },
            libraries: [],
            mainClass: "net.minecraft.client.main.Main",
            minimumLauncherVersion: 21,
        };

        vi.spyOn(requests, "get").mockResolvedValueOnce(mockDetailedData);

        const detailed = await version.getDetails();

        expect(requests.get).toHaveBeenCalledWith(version.url);
        expect(detailed).toBeInstanceOf(DetailedVersion);
        expect(detailed.id).toBe(mockDetailedData.id);
    });
});
