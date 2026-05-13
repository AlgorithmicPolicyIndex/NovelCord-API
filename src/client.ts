import {
	ListObjectOptions,
	NovelAIAccountData,
	NovelAIAccountInformation,
	NovelAIClientOptions,
	NovelAIDecryptedStory,
	NovelAIDecodedStory,
	NovelAIErrorResponse,
	NovelAIKeystoreResponse,
	NovelAILoginOptions,
	NovelAIObjectsResponse,
	NovelAIObjectType,
	NovelAIRawUserObject,
	NovelAIStoryContent,
	NovelAIStoryData,
	NovelAIStoryPair,
} from "./types";
import { loginWithAccessKey } from "./auth";
import { NovelAIError, NovelAILoginError, NovelAIRemoteStorageError } from "./errors";
import { NovelAIKeystore } from "./keystore";
import { createAccessKey, createEncryptionKey } from "./helpers";
import { decodeEditorStructuredDocument } from "./editor";

export class NovelAIClient {
	private readonly baseUrl: string;
	private readonly imageBaseUrl: string;
	private readonly textBaseUrl: string;

	private accessToken: string | null = null;
	private encryptionKey: Uint8Array | null = null;
	private keystore: NovelAIKeystore | null = null;

	constructor(options: NovelAIClientOptions = {}) {
		this.baseUrl = options.baseUrl ?? "https://api.novelai.net";
		this.imageBaseUrl = options.imageBaseUrl ?? "https://image.novelai.net";
		this.textBaseUrl = options.textBaseUrl ?? "https://text.novelai.net";
	}

	public async login(options: NovelAILoginOptions): Promise<void> {
		if ("token" in options) {
			this.accessToken = options.token!;
			this.encryptionKey = null;
			return;
		}

		const accessKey = await createAccessKey(options.email, options.password);
		const loginResponse = await loginWithAccessKey({
			baseUrl: this.baseUrl,
			accessKey,
		});
		const encryptionKey = await createEncryptionKey(options.email, options.password);

		this.accessToken = loginResponse.accessToken;
		this.encryptionKey = encryptionKey;
	}

	public logout(): void {
		this.accessToken = null;
		this.encryptionKey = null;
		this.keystore = null;
	}

	public get token(): string | null {
		return this.accessToken;
	}

	public isLoggedIn(): boolean {
		return !!this.accessToken;
	}

	public async getAccountInformation(): Promise<NovelAIAccountInformation> {
		return this.request<NovelAIAccountInformation>("/user/information");
	}

	public async getAccountData(): Promise<NovelAIAccountData> {
		return this.request<NovelAIAccountData>("/user/data");
	}

	public async getRawKeystore(): Promise<NovelAIKeystoreResponse> {
		return this.request<NovelAIKeystoreResponse>("/user/keystore");
	}

	public async getKeystore(): Promise<NovelAIKeystore> {
		if (!this.encryptionKey) {
			throw new NovelAILoginError(
				"Cannot decrypt keystore without an encryption key. Login with email/password is required.",
			);
		}

		if (this.keystore?.isDecrypted) {
			return this.keystore;
		}

		const rawKeyStore = await this.getRawKeystore();
		const store = new NovelAIKeystore(rawKeyStore);
		await store.decrypt(this.encryptionKey);

		this.keystore = store;
		return store;
	}

	public async downloadObjects(
		type: NovelAIObjectType,
		options: ListObjectOptions = {},
	): Promise<NovelAIObjectsResponse> {
		const searchParams = new URLSearchParams();

		if (options.offset !== undefined) {
			searchParams.append("offset", String(options.offset));
		}

		if (options.limit !== undefined) {
			searchParams.append("limit", String(options.limit));
		}

		if (options.order !== undefined) {
			searchParams.append("order", options.order);
		}

		const queryString = searchParams.toString();
		const path = queryString
			? `/user/objects/${type}?${queryString}`
			: `/user/objects/${type}`;

		return this.request<NovelAIObjectsResponse>(path, {
			baseUrl: this.imageBaseUrl,
		});
	}

	protected getAuthHeaders(): Record<string, string> {
		if (!this.accessToken) {
			throw new NovelAILoginError("No access token is set");
		}

		return {
			Authorization: `Bearer ${this.accessToken}`,
		};
	}

	private async request<TResponse>(
		path: string,
		options: {
			method?: string;
			headers?: Record<string, string>;
			body?: unknown;
			baseUrl?: string;
		} = {},
	): Promise<TResponse> {
		const method = options.method ?? "GET";
		const hasBody = options.body !== undefined;
		const baseUrl = options.baseUrl ?? this.baseUrl;

		const response = await fetch(`${baseUrl}${path}`, {
			method,
			headers: {
				...this.getAuthHeaders(),
				Accept: "application/json",
				...(hasBody ? { "Content-Type": "application/json" } : {}),
				...options.headers,
			},
			body: hasBody ? JSON.stringify(options.body) : undefined,
		});

		if (!response.ok) {
			const errorText = await response.text();
			let message = `NovelAI request failed: ${response.status} ${response.statusText} | Path: ${path} | ${errorText}`;

			try {
				const errorBody = JSON.parse(errorText) as NovelAIErrorResponse;

				message = [
					`NovelAI request failed: ${response.status} ${response.statusText}`,
					`Base URL: ${baseUrl}`,
					`Path: ${path}`,
					errorBody.message ? `Message: ${errorBody.message}` : undefined,
					errorBody.details ? `Details: ${errorBody.details}` : undefined,
				]
				.filter(Boolean)
				.join(" | ");
			} catch (error) {
				if (error instanceof NovelAIRemoteStorageError) {
					throw error;
				}
			}

			throw new NovelAIError(message);
		}

		if (response.status === 204) {
			return undefined as TResponse;
		}

		return response.json() as Promise<TResponse>;
	}

	public async downloadStoryObjectPairs(): Promise<NovelAIStoryPair[]> {
		const [storiesResponse, storyContentResponse] = await Promise.all([
			this.downloadObjects("stories"),
			this.downloadObjects("storycontent"),
		]);

		const contentByMeta = new Map<string, NovelAIRawUserObject>();

		for (const content of storyContentResponse.objects) {
			contentByMeta.set(content.meta, content);
		}

		return storiesResponse.objects.map((story) => ({
			story,
			content: contentByMeta.get(story.meta) ?? null,
		}));
	}

	public async downloadDecryptedStoryContents<TStoryData = unknown, TContent = unknown>():
		Promise<Array<NovelAIDecryptedStory<TStoryData, TContent>>>
	{
		const keystore = await this.getKeystore();
		const storyPairs = await this.downloadStoryObjectPairs();

		const decryptedStories: Array<NovelAIDecryptedStory<TStoryData, TContent>> = [];

		for (const pair of storyPairs) {
			if (!pair.content) {
				continue;
			}

			const storyData = keystore.decryptObjectData<TStoryData>(
				pair.story.meta,
				pair.story.data,
			);

			const contentData = keystore.decryptObjectData<TContent>(
				pair.content.meta,
				pair.content.data,
			);

			decryptedStories.push({
				id: pair.story.id,
				meta: pair.story.meta,
				storyObject: pair.story,
				contentObject: pair.content,
				storyData,
				contentData,
			});
		}

		return decryptedStories;
	}

	public async downloadDecodedStories(): Promise<NovelAIDecodedStory[]> {
		const stories = await this.downloadDecryptedStoryContents<
			NovelAIStoryData,
			NovelAIStoryContent
		>();

		return stories.map((story) => {
			const decodedDocument = decodeEditorStructuredDocument(
				story.contentData.document,
				{
					storyContentVersion: story.contentData.storyContentVersion,
				},
			);

			const content = {
				...story.contentData,
				document: decodedDocument,
			};

			return {
				id: story.id,
				meta: story.meta,
				title: story.storyData.title,
				description: story.storyData.description,
				tags: story.storyData.tags ?? [],
				text: decodedDocument.text,
				story: story.storyData,
				content,
				raw: {
					storyObject: story.storyObject,
					contentObject: story.contentObject,
				},
			};
		});
	}
}