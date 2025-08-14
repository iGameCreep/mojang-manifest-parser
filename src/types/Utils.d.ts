export type ISODateString =
    `${number}-${number}-${number}T${number}:${number}:${number}${string}`;

export type SnapshotId =
    | `${number}${string}`
    | `${number}.${number}-pre${number}`;
export type ReleaseId = `${number}.${number}${string}`;
export type OldBetaId = `b${number}.${number}${string}`;
export type OldAlphaId = `a${number}.${number}${string}`;

export type VersionTypeMap = {
    snapshot: SnapshotId;
    release: ReleaseId;
    old_beta: OldBetaId;
    old_alpha: OldAlphaId;
};
