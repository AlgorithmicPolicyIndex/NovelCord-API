import { inflateRawSync } from "node:zlib";
import sodium from "libsodium-wrappers-sumo";

export interface RawKeystoreData {
	keystore?: string | null;
	changeIndex?: number;
}

interface EncryptedKeystorePayload {
	version: number;
	nonce: number[];
	sdata: number[];
}

interface DecryptedKeystorePayload {
	keys: Record<string, number[]>;
}

interface DecryptedDataResult {
	data: string | null;
	nonce: Uint8Array | null;
	isCompressed: boolean;
}

const COMPRESSION_PREFIX = new Uint8Array([
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x00,
	0x01,
]);

export class NovelAIKeystore {
	private rawData: RawKeystoreData;
	private keys = new Map<string, Uint8Array>();
	private nonce: Uint8Array | null = null;
	private version = 0;
	private decrypted = false;

	public constructor(rawData: RawKeystoreData) {
		this.rawData = rawData;
	}

	public get isDecrypted(): boolean {
		return this.decrypted;
	}

	public get size(): number {
		if (!this.decrypted) {
			throw new Error("Cannot get keystore size from an encrypted keystore.");
		}

		return this.keys.size;
	}

	public getKey(meta: string): Uint8Array {
		if (!this.decrypted) {
			throw new Error("Cannot get key from an encrypted keystore.");
		}

		const key = this.keys.get(meta);

		if (!key) {
			throw new Error(`No keystore key found for meta: ${meta}`);
		}

		return key;
	}

	public hasKey(meta: string): boolean {
		if (!this.decrypted) {
			throw new Error("Cannot check if keystore has a key from an encrypted keystore.");
		}

		return this.keys.has(meta);
	}

	public async decrypt(encryptionKey: Uint8Array): Promise<void> {
		await sodium.ready;

		if (!this.rawData.keystore) {
			this.createEmptyKeystore();
			return;
		}

		const decodedKeystoreJson = Buffer.from(this.rawData.keystore, "base64").toString("utf8");
		const encryptedKeystore = JSON.parse(decodedKeystoreJson) as EncryptedKeystorePayload;

		this.version = encryptedKeystore.version;
		this.nonce = new Uint8Array(encryptedKeystore.nonce);

		if (!encryptedKeystore.sdata || encryptedKeystore.sdata.length === 0) {
			this.keys.clear();
			this.decrypted = true;
			return;
		}

		const encryptedData = new Uint8Array(encryptedKeystore.sdata);

		const result = decryptData(
			encryptedData,
			encryptionKey,
			this.nonce,
		);

		if (result.data === null) {
			throw new Error("Failed to decrypt NovelAI keystore.");
		}

		const decryptedKeystore = JSON.parse(result.data) as DecryptedKeystorePayload;

		this.keys.clear();

		for (const [meta, keyBytes] of Object.entries(decryptedKeystore.keys)) {
			this.keys.set(meta, new Uint8Array(keyBytes));
		}

		this.decrypted = true;
	}

	public decryptObjectData<T = unknown>(
		meta: string,
		base64Data: string,
	): T {
		const key = this.getKey(meta);
		const encryptedData = Buffer.from(base64Data, "base64");


		const result = decryptData(
			new Uint8Array(encryptedData),
			key,
		);

		if (result.data === null) {
			throw new Error(`Failed to decrypt object data for meta: ${meta}`);
		}

		return JSON.parse(result.data) as T;
	}

	private createEmptyKeystore(): void {
		this.nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
		this.version = 2;
		this.keys.clear();
		this.decrypted = true;
	}
}

export function decryptData(
	data: string | Uint8Array,
	key: Uint8Array,
	nonce?: Uint8Array | null,
): DecryptedDataResult {
	if (key.length !== sodium.crypto_secretbox_KEYBYTES) {
		throw new Error(
			`Invalid secretbox key length: expected ${sodium.crypto_secretbox_KEYBYTES}, got ${key.length}`,
		);
	}

	let dataBytes = typeof data === "string"
		? sodium.from_string(data)
		: data;

	let isCompressed = false;

	if (startsWithBytes(dataBytes, COMPRESSION_PREFIX)) {
		isCompressed = true;
		dataBytes = dataBytes.slice(COMPRESSION_PREFIX.length);
	}

	let actualNonce = nonce ?? null;

	if (!actualNonce) {
		actualNonce = dataBytes.slice(0, sodium.crypto_secretbox_NONCEBYTES);
		dataBytes = dataBytes.slice(sodium.crypto_secretbox_NONCEBYTES);
	}

	if (actualNonce.length !== sodium.crypto_secretbox_NONCEBYTES) {
		throw new Error(
			`Invalid secretbox nonce length: expected ${sodium.crypto_secretbox_NONCEBYTES}, got ${actualNonce.length}`,
		);
	}

	try {
		let decryptedData = sodium.crypto_secretbox_open_easy(
			dataBytes,
			actualNonce,
			key,
			"uint8array",
		);

		if (isCompressed) {
			decryptedData = inflateRawSync(decryptedData);
		}

		return {
			data: sodium.to_string(decryptedData),
			nonce: actualNonce,
			isCompressed,
		};
	} catch {
		return {
			data: null,
			nonce: null,
			isCompressed: false,
		};
	}
}

function startsWithBytes(data: Uint8Array, prefix: Uint8Array): boolean {
	if (data.length < prefix.length) {
		return false;
	}

	for (let index = 0; index < prefix.length; index++) {
		if (data[index] !== prefix[index]) {
			return false;
		}
	}

	return true;
}