import sodium from "libsodium-wrappers-sumo";

export const NOVELAI_ACCESS_KEY_DOMAIN = "novelai_data_access_key";
export const NOVELAI_ENCRYPTION_KEY_DOMAIN = "novelai_data_encryption_key";

interface NovelAIArgonHashOptions {
	email: string;
	password: string;
	size: number;
	domain: string;
}

async function createNovelAISalt(
	email: string,
	password: string,
	domain: string,
): Promise<Uint8Array> {
	await sodium.ready;

	const normalizedEmail = email.trim().toLowerCase();
	const saltInput = `${password.slice(0, 6)}${normalizedEmail}${domain}`;

	const salt = sodium.crypto_generichash(
		sodium.crypto_pwhash_SALTBYTES,
		sodium.from_string(saltInput),
		null,
		"uint8array",
	);

	if (salt.length !== sodium.crypto_pwhash_SALTBYTES) {
		throw new Error(
			`Invalid generated salt length: expected ${sodium.crypto_pwhash_SALTBYTES}, got ${salt.length}`,
		);
	}

	return salt;
}

export async function novelAIArgonHashBase64(
	options: NovelAIArgonHashOptions,
): Promise<string> {
	await sodium.ready;

	const salt = await createNovelAISalt(
		options.email,
		options.password,
		options.domain,
	);

	return sodium.crypto_pwhash(
		options.size,
		sodium.from_string(options.password),
		salt,
		2,
		2_000_000,
		sodium.crypto_pwhash_ALG_ARGON2ID13,
		"base64",
	);
}

export async function novelAIArgonHashBytes(
	options: NovelAIArgonHashOptions,
): Promise<Uint8Array> {
	await sodium.ready;

	const salt = await createNovelAISalt(
		options.email,
		options.password,
		options.domain,
	);

	return sodium.crypto_pwhash(
		options.size,
		sodium.from_string(options.password),
		salt,
		2,
		2_000_000,
		sodium.crypto_pwhash_ALG_ARGON2ID13,
		"uint8array",
	);
}

export async function createAccessKey(
	email: string,
	password: string,
): Promise<string> {
	const accessKey = await novelAIArgonHashBase64({
		email,
		password,
		size: 64,
		domain: NOVELAI_ACCESS_KEY_DOMAIN,
	});

	return accessKey.slice(0, 64);
}

export async function createEncryptionKey(
	email: string,
	password: string,
): Promise<Uint8Array> {
	await sodium.ready;

	const preKey = await novelAIArgonHashBase64({
		email,
		password,
		size: 128,
		domain: NOVELAI_ENCRYPTION_KEY_DOMAIN,
	});

	const preKeyWithoutPadding = preKey.replaceAll("=", "");

	return sodium.crypto_generichash(
		sodium.crypto_secretbox_KEYBYTES,
		sodium.from_string(preKeyWithoutPadding),
		null,
		"uint8array",
	);
}