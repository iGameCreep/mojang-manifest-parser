import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { LauncherMeta } from "./LauncherMeta";
import { Endpoint } from "../core/Endpoint.enum";
import * as requests from "../core/requests";
import { LauncherVersion } from "./Version";

describe("LauncherMeta", () => {
    let launcherMeta: LauncherMeta;

    beforeEach(() => {
        launcherMeta = new LauncherMeta();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should fetch versions and return latest and versions array", async () => {
        const mockData = {
            latest: { release: "1.20.1", snapshot: "25w33a" },
            versions: [
                {
                    id: "1.21.8",
                    type: "release",
                    url: "https://piston-meta.mojang.com/v1/packages/b282396af887031d2f5cdcb7cbccd547f6d0067e/1.21.8.json",
                    time: "2025-08-12T06:46:43+00:00",
                    releaseTime: "2025-07-17T12:04:02+00:00",
                    sha1: "b282396af887031d2f5cdcb7cbccd547f6d0067e",
                    complianceLevel: 1,
                },
                {
                    id: "25w33a",
                    type: "snapshot",
                    url: "https://piston-meta.mojang.com/v1/packages/668fe51f971b2e5d55c17b8a39d59a924728d383/25w33a.json",
                    time: "2025-08-12T11:55:29+00:00",
                    releaseTime: "2025-08-12T11:45:24+00:00",
                    sha1: "668fe51f971b2e5d55c17b8a39d59a924728d383",
                    complianceLevel: 1,
                },
            ],
        };
        vi.spyOn(requests, "get").mockResolvedValue(mockData);

        const result = await launcherMeta.getVersions();

        expect(requests.get).toHaveBeenCalledWith(Endpoint.VERSION_MANIFEST);
        expect(result.latest).toEqual(mockData.latest);
        expect(result.versions[0]).toBeInstanceOf(LauncherVersion);
    });

    it("should handle empty versions array", async () => {
        const mockData = {
            latest: { release: "1.20.1", snapshot: "23w31a" },
            versions: [],
        };
        vi.spyOn(requests, "get").mockResolvedValue(mockData);

        const result = await launcherMeta.getVersions();

        expect(result.versions).toEqual([]);
    });

    it("should throw if get fails", async () => {
        vi.spyOn(requests, "get").mockRejectedValue(new Error("Network error"));

        await expect(launcherMeta.getVersions()).rejects.toThrow(
            "Network error"
        );
    });
});
