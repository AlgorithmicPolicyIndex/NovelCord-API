import type { EditorStructuredDocument } from "./editor";

export interface NovelAIErrorResponse {
	statusCode: number;
	message: string;
	details?: string;
}

export type NovelAILoginOptions =
	| {
	email: string;
	password: string;
	token?: never;
}
	| {
	token: string;
	email?: never;
	password?: never;
};

export interface NovelAIClientOptions {
	baseUrl?: string;
	imageBaseUrl?: string;
	textBaseUrl?: string;
}

export interface NovelAILoginResponse {
	accessToken: string;
}

export interface NovelAIAccountInformation {
	emailVerified: boolean;
	emailVerificationLetterSent: boolean;
	hasPlaintextEmail: boolean;
	plainTextEmail: string | null;
	allowMarketingEmails: boolean;
	trialActivated: boolean;
	trialActionsLeft: number;
	trialImagesLeft: number;
	accountCreatedAt: number;
	banStatus: string;
	banMessage: string | null;
	needsAddressChange: boolean;
	loginMethod: string;
}

export enum SubscriptionTiers {
	PAPER,
	TABLET,
	SCROLL,
	OPUS,
}

export interface NovelAIAccountData {
	priority: {
		maxPriorityActions: number;
		nextRefillAt: number;
		taskPriority: number;
	};
	subscription: {
		tier: SubscriptionTiers;
		active: boolean;
		expiresAt: number;
		perks: {
			maxPriorityActions: number;
			startPriority: number;
			contextTokens: number;
			unlimitedMaxPriority: boolean;
			moduleTrainingSteps: number;
		};
		paymentProcessorData: unknown;
		trainingStepsLeft: {
			fixedTrainingStepsLeft: number;
			purchasedTrainingSteps: number;
		};
		isGracePeriod: boolean;
	};
	keystore: {
		keystore?: string | null;
		changeIndex?: number;
	};
	settings: string;
	information: NovelAIAccountInformation;
}

export type NovelAIObjectType =
	| "stories"
	| "storycontent"
	| "presets"
	| "aimodules"
	| "shelf"
	| string;

export type NovelAIObjectOrder =
	| "asc"
	| "desc";

export interface ListObjectOptions {
	offset?: number;
	limit?: number;
	order?: NovelAIObjectOrder;
}

export interface NovelAIRawUserObject {
	id: string;
	type: string;
	meta: string;
	data: string;
	lastUpdatedAt: number;
	changeIndex: number;
}

export interface NovelAIStoryPair {
	story: NovelAIRawUserObject;
	content: NovelAIRawUserObject | null;
}

export interface NovelAIDecryptedStory<TStoryData = unknown, TContent = unknown> {
	id: string;
	meta: string;
	storyObject: NovelAIRawUserObject;
	contentObject: NovelAIRawUserObject;
	storyData: TStoryData;
	contentData: TContent;
}

export interface NovelAIStoryData {
	storyMetadataVersion?: number;
	id?: string;
	remoteId?: string;
	remoteStoryId?: string;
	title?: string;
	description?: string;
	textPreview?: string;
	isTA?: boolean;
	favorite?: boolean;
	tags?: string[];
	createdAt?: number;
	lastUpdatedAt?: number;
	isModified?: boolean;
	hasDocument?: boolean;
	shelf?: string | null;
	remote?: boolean;
	lastSavedAt?: number | Date | string;
	eventId?: string;
	createdWithNoAccount?: boolean;
	children?: string[];
	changeIndex?: number;
	[key: string]: unknown;
}

export type NovelAIStorySettings = Record<string, unknown>;
export type NovelAIStoryContextEntry = Record<string, unknown>;
export type NovelAILorebook = Record<string, unknown>;
export type NovelAIStoryContextConfig = Record<string, unknown>;
export type NovelAIEphemeralContextEntry = Record<string, unknown>;
export type NovelAIContextDefaults = Record<string, unknown>;
export type NovelAIPhraseBiasGroup = Record<string, unknown>;
export type NovelAIBannedSequenceGroup = Record<string, unknown>;
export type NovelAIMessageSettings = Record<string, unknown>;
export type NovelAISideChat = Record<string, unknown>;
export type NovelAIUserScript = Record<string, unknown>;
export type NovelAIScriptStorage = Record<string, unknown>;

export interface NovelAIStoryContent {
	storyContentVersion: number;
	settings: NovelAIStorySettings;
	document: unknown;
	context: NovelAIStoryContextEntry[];
	lorebook: NovelAILorebook;
	storyContextConfig: NovelAIStoryContextConfig;
	ephemeralContext: NovelAIEphemeralContextEntry[];
	contextDefaults: NovelAIContextDefaults;
	settingsDirty: boolean;
	phraseBiasGroups: NovelAIPhraseBiasGroup[];
	bannedSequenceGroups: NovelAIBannedSequenceGroup[];
	messageSettings: NovelAIMessageSettings;
	sideChats: NovelAISideChat[];
	userScripts: NovelAIUserScript[];
	scriptStorage: NovelAIScriptStorage;
	[key: string]: unknown;
}

export interface NovelAIDecodedStoryContent
	extends Omit<NovelAIStoryContent, "document"> {
	document: EditorStructuredDocument;
}

export interface NovelAIDecodedStory {
	id: string;
	meta: string;
	title?: string;
	description?: string;
	tags: string[];
	text: string;
	story: NovelAIStoryData;
	content: NovelAIDecodedStoryContent;
	raw: {
		storyObject: NovelAIRawUserObject;
		contentObject: NovelAIRawUserObject;
	};
}

export type NovelAIEditorV2StoryContent = NovelAIStoryContent;
export type NovelAIEditorV2DecodedContent = NovelAIDecodedStoryContent;
export type NovelAIEditorV2Story = NovelAIDecodedStory;

export interface NovelAIUserObject<TMeta = unknown, TData = unknown> {
	id: string;
	type: string;
	meta: TMeta;
	data: TData;
	lastUpdatedAt?: number;
	changeIndex?: number;
}

export interface NovelAIObjectsResponse {
	objects: NovelAIRawUserObject[];
}

export interface CreateShelfOptions {
	name: string;
	description?: string;
}

export interface NovelAIShelfMeta {
	title: string;
	description?: string;
}

export interface NovelAIShelfData {
	children: string[];
}

export interface NovelAIKeystoreResponse {
	keystore?: string | null;
	changeIndex?: number;
}