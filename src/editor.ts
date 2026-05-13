import {
	decodeEditorV2StructuredDocument,
	EditorV2StructuredDocument,
	extractEditorV2Text,
	readEditorV2Document,
} from "./editor-v2";
import {
	decodeEditorV1StructuredDocument,
	EditorV1StructuredDocument,
	extractEditorV1Text,
	readEditorV1Document,
} from "./editor-v1";

export type NovelAIEditorVersion = 1 | 2;

export type EditorStructuredDocument =
	| EditorV1StructuredDocument
	| EditorV2StructuredDocument;

export interface DecodeEditorDocumentOptions {
	editorVersion?: NovelAIEditorVersion;
	storyContentVersion?: number;
}

export function getEditorVersionFromStoryContentVersion(
	storyContentVersion: number | undefined,
): NovelAIEditorVersion {
	if (storyContentVersion === undefined) {
		return 2;
	}

	if (storyContentVersion >= 7) {
		return 2;
	}

	return 1;
}

export function decodeEditorStructuredDocument(
	document: unknown,
	options: DecodeEditorDocumentOptions = {},
): EditorStructuredDocument {
	const editorVersion = options.editorVersion
		?? getEditorVersionFromStoryContentVersion(options.storyContentVersion);

	if (editorVersion === 2) {
		return decodeEditorV2StructuredDocument(document);
	}

	return decodeEditorV1StructuredDocument(document);
}

export function readEditorDocument(
	document: unknown,
	options: DecodeEditorDocumentOptions = {},
): EditorStructuredDocument {
	const editorVersion = options.editorVersion
		?? getEditorVersionFromStoryContentVersion(options.storyContentVersion);

	if (editorVersion === 2) {
		return readEditorV2Document(document);
	}

	return readEditorV1Document(document);
}

export function extractEditorText(
	document: unknown,
	options: DecodeEditorDocumentOptions = {},
): string {
	const editorVersion = options.editorVersion
		?? getEditorVersionFromStoryContentVersion(options.storyContentVersion);

	if (editorVersion === 2) {
		return extractEditorV2Text(document);
	}

	return extractEditorV1Text(document);
}

export function isEditorV2Document(
	document: EditorStructuredDocument,
): document is EditorV2StructuredDocument {
	return document.editorVersion === 2;
}

export function isEditorV1Document(
	document: EditorStructuredDocument,
): document is EditorV1StructuredDocument {
	return document.editorVersion === 1;
}