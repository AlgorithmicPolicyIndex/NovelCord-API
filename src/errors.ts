export class NovelAIError extends Error {
	public constructor(message: string) {
		super(message);
		this.name = 'NovelAIError';
	}
}

export class NovelAIAuthenticationError extends NovelAIError {
	public constructor(message = "NovelAI authentication failed.") {
		super(message);
		this.name = 'NovelAIAuthenticationError';
	}
}

export class NovelAILoginError extends NovelAIError {
	public constructor(message = "NovelAI login failed.") {
		super(message);
		this.name = 'NovelAILoginError';
	}
}

export class NovelAIRemoteStorageError extends NovelAIError {
	public constructor(message = "NovelAI remote storage is unavailable.") {
		super(message);
		this.name = 'NovelAIRemoteStorageError';
	}
}