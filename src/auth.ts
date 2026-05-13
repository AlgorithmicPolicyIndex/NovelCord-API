import {NovelAILoginResponse} from "./types";
import {NovelAIAuthenticationError} from "./errors";

interface LoginWithAccessKeyOptions {
	baseUrl: string;
	accessKey: string;
}

export async function loginWithAccessKey(
	{baseUrl, accessKey}: LoginWithAccessKeyOptions
): Promise<NovelAILoginResponse> {
	const response = await fetch(`${baseUrl}/user/login`, {
		method: 'POST',
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			key: accessKey
		}),
	});

	if (!response.ok) {
		throw new NovelAIAuthenticationError(
			`Failed to authenticate with NovelAI: ${response.status}`
		);
	}

	const data = (await response.json()) as { accessToken?: string };

	if (!data.accessToken) {
		throw new NovelAIAuthenticationError(
			"NovelAI login response did not include an access token"
		);
	}

	return {
		accessToken: data.accessToken,
	}
}