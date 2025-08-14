import { Endpoint } from "../core/Endpoint.enum";

export interface IAsset {
    hash: string;
    size: number;
}
export interface IAssetDictionary {
    objects: {
        [name: string]: IAsset;
    };
}

export class Asset implements IAsset {
    readonly name: string;
    readonly hash;
    readonly size;

    constructor(name: string, data: IAsset) {
        this.name = name;
        this.hash = data.hash;
        this.size = data.size;
    }

    public getUrl(): string {
        const subHash = this.hash.substring(0, 2);
        return `${Endpoint.RESOURCES}/${subHash}/${this.hash}`;
    }
}

export class Assets {
    readonly objects: Asset[] = [];

    constructor(data: IAssetDictionary) {
        for (const [name, asset] of Object.entries(data.objects)) {
            this.objects.push(new Asset(name, asset));
        }
    }
}
