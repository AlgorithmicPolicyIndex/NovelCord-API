export interface EditorV1StructuredDocument {
	editorVersion: 1;
	raw: unknown;
	text: string;
}

export function decodeEditorV1StructuredDocument(document: unknown): EditorV1StructuredDocument {
	return readEditorV1Document(document);
}

export function readEditorV1Document(document: unknown): EditorV1StructuredDocument {
	throw new Error(
		"NovelAI Editor V1 documents are not supported yet. Only Editor V2 documents are currently supported.",
	);
}

export function extractEditorV1Text(document: unknown): string {
	return readEditorV1Document(document).text;
}