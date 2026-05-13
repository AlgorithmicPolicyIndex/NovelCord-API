import {NovelAIClient} from "../../src/client";
import { config } from "dotenv";
import {resolve} from "node:path";

config({
	path: resolve(process.cwd(), ".env")
});

/**
 * @type {NovelAIClient}
 */
let client;

export async function getLoggedInClient() {
	if (client?.isLoggedIn()) {
		return client;
	}

	if (!process.env.NOVELAI_EMAIL || !process.env.NOVELAI_PASSWORD) {
		throw new Error("NovelAI email and password must be set in the environment variables");
	}

	client = new NovelAIClient();
	await client.login({
		email: process.env.NOVELAI_EMAIL,
		password: process.env.NOVELAI_PASSWORD,
	});

	return client;
}