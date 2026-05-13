import { addExtension, Packr, Unpackr } from "msgpackr";

export enum EditorV2SectionType {
	Section = 0,
	Text = 1,
	Diff = 2,
}

export enum EditorV2ChangeType {
	Create = 0,
	Update = 1,
	Remove = 2,
}

export type EditorV2Source = number | string | undefined;

export enum EditorV2TextSource {
	UserInput = 1,
	AIGeneration = 2,
	Prompt = 10,
}
export interface EditorV2MetaAnnotation {
	position: number;
	data: EditorV2TextSource;
	length: number;
}

export type EditorV2MetaMap = Map<number, EditorV2MetaAnnotation[]>;

export interface EditorV2TextSection {
	type: EditorV2SectionType.Text | number;
	text: string;
	meta?: EditorV2MetaMap;
	source?: EditorV2Source;
}

export interface EditorV2SectionPositionChange {
	type: EditorV2SectionType.Section | number;
	section: number;
	after: number;
}

export interface EditorV2TextDiffPart {
	from: number;
	to: number;
	delete: string;
	insert: string;
}

export type EditorV2DiffMetas =
	| Map<number, EditorV2MetaMap[]>
	| EditorV2MetaMap[][]
	| unknown[];

export interface EditorV2TextDiffPayload {
	parts: EditorV2TextDiffPart[];
	metas?: EditorV2DiffMetas;
	source?: EditorV2Source;
}

export interface EditorV2DiffWrapperPayload {
	diff?: EditorV2TextDiffPayload;
}

export interface EditorV2CreateChange {
	type: EditorV2ChangeType.Create;
	section: EditorV2TextSection;
	after: number;
}

export interface EditorV2UpdateChange {
	type: EditorV2ChangeType.Update;
	diff: EditorV2DiffWrapperPayload;
}

export interface EditorV2RemoveChange {
	type: EditorV2ChangeType.Remove;
}

export type EditorV2KnownChange =
	| EditorV2CreateChange
	| EditorV2UpdateChange
	| EditorV2RemoveChange

export type EditorV2Change =
	| EditorV2KnownChange
	| Record<string, unknown>;

export type EditorV2HistoryRoute = string | number | undefined;

export interface EditorV2HistoryNodePayload {
	id?: number;
	parent?: number;
	children?: Set<number>;
	route?: EditorV2HistoryRoute;
	changes?: Map<number, EditorV2Change>;
	date?: Date;
	genPosition?: number;
}

export interface EditorV2HistoryPayload {
	root?: number;
	current?: number;
	nodes?: Map<number, EditorV2HistoryNode>;
}

export interface EditorV2DocumentPayload {
	sections?: Map<number, EditorV2TextSection>;
	order?: number[];
	history?: EditorV2History;
	dirtySections?: Map<number, EditorV2Change>;
	step?: number;
}

export interface EditorV2TextDiff {
	from: number;
	to: number;
	deleteText: string;
	insertText: string;
}

export interface EditorV2Record {
	reference: string;
	schema: string[];
	startIndex: number;
	values: EditorV2RecordValue[];
	object: EditorV2RecordObject;
}

export type EditorV2SerializableValue =
	| string
	| number
	| boolean
	| bigint
	| null
	| undefined
	| Date

export type EditorV2RecordSchema = string[];
export type EditorV2RecordValue = EditorV2SerializableValue;
export type EditorV2RecordObject = Record<string, EditorV2SerializableValue>;
export type EditorV2SectionId = number | string;

export interface EditorV2Paragraph {
	text: string;
	textWithFormatting?: string;
	prefix: string;
	suffix: string;
	source?: EditorV2Source;
	sectionId?: EditorV2SectionId;
}


export interface EditorV2StructuredDocument {
	editorVersion: 2;
	raw: EditorV2Document;

	// History Stuff
	// Uses Extension 20
	sections: EditorV2SectionMap;
	order: EditorV2SectionId[];
	history: EditorV2History;
	dirtySections: EditorV2ChangeMap;
	step: number;

	currentNode?: EditorV2HistoryNode;
	rootNode?: EditorV2HistoryNode;

	baseText: string;
	diffs: EditorV2TextDiff[];
	paragraphs: EditorV2Paragraph[];
	text: string;
}

interface EditorV2DocumentLike {
	sections?: EditorV2SectionMap;
	order?: EditorV2SectionId[];
	history?: EditorV2HistoryLike;
	dirtySections?: EditorV2ChangeMap;
	step?: number;
}

export type EditorV2SectionMap =
	| Map<EditorV2SectionId, EditorV2TextSection>
	| Record<string, EditorV2TextSection>;

export type EditorV2ChangeMap =
	| Map<EditorV2SectionId, EditorV2Change>
	| Record<string, EditorV2Change>;

interface EditorV2HistoryLike {
	root?: EditorV2HistoryNodeId;
	current?: EditorV2HistoryNodeId;
	nodes?: EditorV2HistoryNodeMap;
}

export type EditorV2HistoryNodeId = number | string;

export type EditorV2HistoryNodeMap =
	| Map<EditorV2HistoryNodeId, EditorV2HistoryNodeLike>
	| Record<string, EditorV2HistoryNodeLike>;

interface EditorV2HistoryNodeLike {
	id?: EditorV2HistoryNodeId;
	parent?: EditorV2HistoryNodeId;
	children?: Set<EditorV2HistoryNodeId> | EditorV2HistoryNodeId[];
	route?: EditorV2HistoryRoute;
	changes?: EditorV2ChangeMap;
	date?: Date;
	genPosition?: number;
}

// Module 54758, Document Class
class EditorV2Document {
	public sections: Map<number, EditorV2TextSection>;
	public order: number[];
	public history: EditorV2History;
	public dirtySections: Map<number, EditorV2Change>;
	public step: number;

	public constructor(payload: EditorV2DocumentPayload = {}) {
		this.sections = payload.sections ?? new Map<number, EditorV2TextSection>();
		this.order = payload.order ?? [];
		this.history = payload.history ?? new EditorV2History();
		this.dirtySections = payload.dirtySections ?? new Map<number, EditorV2Change>();
		this.step = payload.step ?? 0;
	}

	public toJSON(): EditorV2DocumentPayload {
		return {
			sections: this.sections,
			order: this.order,
			history: this.history,
			dirtySections: this.dirtySections,
			step: this.step,
		};
	}

	// Creating ALL Source Code Functions
	clear()
	addToOrder(e, t)
	removeFromOrder(e)
	getSections
	getSection(e)
	getSectionsBefore(e, t)
	getDescendents()
	getDescendent(e)
	getHistoryNode()
	getHistoryRoot()
	isDirty()
	pushChange(e)
	canPushHistory()
	pushHistory(e)
	withPushHistory()
	canPopHistory()
	popHistory()
	canDescendHistory()
	descendHistory(e)
	appendText(e, t, r)
	appendSections(e)
	getOrderIndex(e)
	getLastSectiondID()
	getStep()
	getText()
	getTextWithSourcePrefix(e)
	getParagraphWithSourcePrefix(e)
	getLength()
	toString()
	toJSON()
	getSectionForCharacterPosition(e)
	getSectionsForCharacterRange(e, t)
	findText(e)
	findAllText(e)

	// Seems to be the MAJOR return, that has more sub functions
	get scriptAccessor()
}

class EditorV2History {
	public root: number | undefined;
	public current: number | undefined;
	public nodes: Map<number, EditorV2HistoryNode>;

	public constructor(payload: EditorV2HistoryPayload = {}) {
		this.root = payload.root;
		this.current = payload.current;
		this.nodes = payload.nodes ?? new Map<number, EditorV2HistoryNode>();
	}

	public toJSON(): EditorV2HistoryPayload {
		return {
			root: this.root,
			current: this.current,
			nodes: this.nodes,
		};
	}
}

class EditorV2HistoryNode {
	public id: number | undefined;
	public parent: number | undefined;
	public children: Set<number>;
	public route: EditorV2HistoryRoute;
	public changes: Map<number, EditorV2Change>;
	public date: Date | undefined;
	public genPosition: number | undefined;

	public constructor(payload: EditorV2HistoryNodePayload = {}) {
		this.id = payload.id;
		this.parent = payload.parent;
		this.children = payload.children ?? new Set<number>();
		this.route = payload.route;
		this.changes = payload.changes ?? new Map<number, EditorV2Change>();
		this.date = payload.date;
		this.genPosition = payload.genPosition;
	}

	public toJSON(): EditorV2HistoryNodePayload {
		return {
			id: this.id,
			parent: this.parent,
			children: this.children,
			route: this.route,
			changes: this.changes,
			date: this.date,
			genPosition: this.genPosition,
		};
	}
}

class EditorV2DiffWrapper {
	public diff: EditorV2TextDiffPayload | undefined;

	public constructor(payload: EditorV2DiffWrapperPayload = {}) {
		this.diff = payload.diff;
	}

	public toJSON(): EditorV2TextDiffPayload | undefined {
		return this.diff;
	}
}

class EditorV2TextDiffWrapper {
	public parts: EditorV2TextDiffPart[];
	public metas: EditorV2DiffMetas | undefined;
	public source: EditorV2Source;

	public constructor(payload: EditorV2TextDiffPayload = { parts: [] }) {
		this.parts = payload.parts ?? [];
		this.metas = payload.metas;
		this.source = payload.source;
	}

	public toJSON(): EditorV2TextDiffPayload {
		return {
			parts: this.parts,
			metas: this.metas,
			source: this.source,
		};
	}
}

addExtension({
	Class: EditorV2Document,
	type: 20,
	write(document: EditorV2Document): EditorV2DocumentPayload {
		return document.toJSON();
	},
	read(payload: EditorV2DocumentPayload): EditorV2Document {
		return new EditorV2Document(payload);
	},
});

addExtension({
	Class: EditorV2History,
	type: 30,
	write(history: EditorV2History): EditorV2HistoryPayload {
		return history.toJSON();
	},
	read(payload: EditorV2HistoryPayload): EditorV2History {
		return new EditorV2History(payload);
	},
});

addExtension({
	Class: EditorV2HistoryNode,
	type: 31,
	write(node: EditorV2HistoryNode): EditorV2HistoryNodePayload {
		return node.toJSON();
	},
	read(payload: EditorV2HistoryNodePayload): EditorV2HistoryNode {
		return new EditorV2HistoryNode(payload);
	},
});

addExtension({
	Class: EditorV2DiffWrapper,
	type: 40,
	write(diff: EditorV2DiffWrapper): EditorV2TextDiffPayload | undefined {
		return diff.toJSON();
	},
	read(payload: EditorV2TextDiffPayload | undefined): EditorV2DiffWrapper {
		return new EditorV2DiffWrapper({
			diff: payload,
		});
	},
});

addExtension({
	Class: EditorV2TextDiffWrapper,
	type: 41,
	write(diff: EditorV2TextDiffWrapper): EditorV2TextDiffPayload {
		return diff.toJSON();
	},
	read(payload: EditorV2TextDiffPayload): EditorV2TextDiffWrapper {
		return new EditorV2TextDiffWrapper(payload);
	},
});

const editorV2Packr = new Packr({
	moreTypes: true,
	structuredClone: false,
});

const editorV2Unpackr = new Unpackr({
	moreTypes: true,
	structuredClone: false,
});

export function decodeEditorV2Document(document: string): unknown {
	return editorV2Unpackr.unpack(Buffer.from(document, "base64"));
}

export function encodeEditorV2Document(document: unknown): string {
	return Buffer.from(editorV2Packr.pack(document)).toString("base64");
}

export function isEditorV2StructuredDocument(value: unknown): value is EditorV2StructuredDocument {
	return Boolean(
		value
		&& typeof value === "object"
		&& "editorVersion" in value
		&& Reflect.get(value, "editorVersion") === 2
		&& "raw" in value
		&& "rawValues" in value
		&& "records" in value
		&& "baseText" in value
		&& "diffs" in value
		&& "paragraphs" in value
		&& "text" in value
	);
}

export function readEditorV2Document(document: unknown): EditorV2StructuredDocument {
	if (isEditorV2StructuredDocument(document)) {
		return document;
	}

	if (typeof document === "string") {
		return structureEditorV2Document(decodeEditorV2Document(document));
	}

	return structureEditorV2Document(document);
}

export function decodeEditorV2StructuredDocument(document: unknown): EditorV2StructuredDocument {
	return readEditorV2Document(document);
}

function toEditorV2Document(document: unknown): EditorV2Document {
	if (document instanceof EditorV2Document) {
		return document;
	}

	if (isObject(document)) {
		return new EditorV2Document({
			sections: getObjectProperty(document, "sections") as Map<number, EditorV2TextSection> | undefined,
			order: getObjectProperty(document, "order") as number[] | undefined,
			history: getObjectProperty(document, "history") as EditorV2History | undefined,
			dirtySections: getObjectProperty(document, "dirtySections") as Map<number, EditorV2Change> | undefined,
			step: getObjectProperty(document, "step") as number | undefined,
		});
	}

	throw new Error("Invalid Editor V2 document payload.");
}

export function structureEditorV2Document(document: unknown): EditorV2StructuredDocument {
	const editorDocument = toEditorV2Document(document);

	const paragraphs = getEditorV2ParagraphsFromDocumentObject(editorDocument);
	const text = paragraphsToText(paragraphs);
	const baseText = getBaseEditorV2TextFromDocumentObject(editorDocument);
	const diffs = getEditorV2DiffsFromDocumentObject(editorDocument);
	const currentNode = getEditorV2HistoryNode(editorDocument.history, editorDocument.history.current);
	const rootNode = getEditorV2HistoryNode(editorDocument.history, editorDocument.history.root);

	return {
		editorVersion: 2,
		raw: editorDocument,

		sections: editorDocument.sections,
		order: editorDocument.order,
		history: editorDocument.history,
		dirtySections: editorDocument.dirtySections,
		step: editorDocument.step,

		currentNode,
		rootNode,

		baseText,
		diffs,
		paragraphs,
		text,
	};
}

export function getEditorV2HistoryNode(
	history: EditorV2History,
	nodeId: EditorV2HistoryNodeId | undefined,
): EditorV2HistoryNode | undefined {
	if (nodeId === undefined) {
		return undefined;
	}

	const directNode = history.nodes.get(Number(nodeId));

	if (directNode) {
		return directNode;
	}

	return history.nodes.get(nodeId as number);
}

export function extractEditorV2Text(document: unknown): string {
	return readEditorV2Document(document).text;
}

export function extractEditorV2TextFromBase64Document(document: string): string {
	return extractEditorV2Text(document);
}

export function getEditorV2TextWithSourcePrefix(document: unknown): string {
	return readEditorV2Document(document).paragraphs
	.map((paragraph) => paragraph.prefix + (paragraph.textWithFormatting ?? paragraph.text) + paragraph.suffix)
	.join("\n");
}

function getEditorV2ParagraphsFromDocumentObject(document: unknown): EditorV2Paragraph[] {
	if (!isObject(document)) {
		return [];
	}

	const documentObject = document as EditorV2DocumentLike;

	if (!("sections" in documentObject) || !("order" in documentObject)) {
		return [];
	}

	const sections = documentObject.sections;
	const order = toArray(documentObject.order);
	const dirtySections = documentObject.dirtySections;

	const paragraphs: EditorV2Paragraph[] = [];

	for (const sectionId of order) {
		const section = getMapLikeValue(sections, sectionId);

		if (!section) {
			continue;
		}

		const changedSection = getDirtyChangedSection(dirtySections, sectionId);
		const resolvedSection = changedSection ?? section;
		const text = getSectionText(resolvedSection);

		if (text === undefined) {
			continue;
		}

		paragraphs.push({
			text,
			prefix: getSectionSourcePrefix(resolvedSection),
			suffix: getSectionSourceSuffix(resolvedSection),
			source: getObjectProperty(resolvedSection, "source") as EditorV2Source | undefined,
			sectionId: normalizeSectionId(sectionId),
		});
	}

	if (paragraphs.length > 0) {
		return paragraphs;
	}

	return getEditorV2ParagraphsFromHistory(documentObject);
}

function getEditorV2ParagraphsFromHistory(document: EditorV2DocumentLike): EditorV2Paragraph[] {
	const history = document.history;

	if (!isObject(history)) {
		return [];
	}

	const historyObject = history as EditorV2HistoryLike;
	const currentNode = getCurrentHistoryNode(historyObject);

	if (!currentNode) {
		return [];
	}

	const changes = getObjectProperty(currentNode, "changes");
	const sections = document.sections;
	const paragraphs: EditorV2Paragraph[] = [];

	for (const change of getChangeItems(changes)) {
		const sectionId = getObjectProperty(change, "section");
		const changedSection = getObjectProperty(change, "changedSection");
		const afterSection = getObjectProperty(change, "after");
		const section = changedSection ?? afterSection ?? getMapLikeValue(sections, sectionId);

		const text = getSectionText(section);

		if (text === undefined) {
			continue;
		}

		paragraphs.push({
			text,
			prefix: getSectionSourcePrefix(section),
			suffix: getSectionSourceSuffix(section),
			source: getObjectProperty(section, "source") as EditorV2Source | undefined,
			sectionId: normalizeSectionId(sectionId),
		});
	}

	return paragraphs;
}

function paragraphsToText(paragraphs: EditorV2Paragraph[]): string {
	return paragraphs
	.map((paragraph) => paragraph.prefix + (paragraph.textWithFormatting ?? paragraph.text) + paragraph.suffix)
	.join("\n");
}

function getBaseEditorV2TextFromDocumentObject(document: unknown): string {
	if (!isObject(document)) {
		return "";
	}

	const documentObject = document as EditorV2DocumentLike;
	const sections = documentObject.sections;
	const order = toArray(documentObject.order);

	const textParts: string[] = [];

	for (const sectionId of order) {
		const section = getMapLikeValue(sections, sectionId);
		const text = getSectionText(section);

		if (text !== undefined) {
			textParts.push(text);
		}
	}

	return textParts.join("\n");
}

function getEditorV2DiffsFromDocumentObject(document: unknown): EditorV2TextDiff[] {
	const diffs: EditorV2TextDiff[] = [];

	visit(document, (value) => {
		const diff = readDiff(value);

		if (diff) {
			diffs.push(diff);
		}
	});

	return diffs;
}

function applyEditorV2Diffs(text: string, diffs: EditorV2TextDiff[]): string {
	let result = text;

	for (const diff of diffs) {
		result = `${result.slice(0, diff.from)}${diff.insertText}${result.slice(diff.to)}`;
	}

	return result;
}

function readDiff(value: unknown): EditorV2TextDiff | null {
	if (!isObject(value)) {
		return null;
	}

	const from = getObjectProperty(value, "from");
	const to = getObjectProperty(value, "to");
	const deleteText = getObjectProperty(value, "delete");
	const insertText = getObjectProperty(value, "insert");

	if (
		typeof from === "number"
		&& typeof to === "number"
		&& typeof deleteText === "string"
		&& typeof insertText === "string"
	) {
		return {
			from,
			to,
			deleteText,
			insertText,
		};
	}

	return null;
}

function getCurrentHistoryNode(history: EditorV2HistoryLike): EditorV2HistoryNodeLike | null {
	const current = history.current;
	const nodes = history.nodes;

	if (current === undefined || current === null || !nodes) {
		return null;
	}

	const node = getMapLikeValue(nodes, current);

	if (isObject(node)) {
		return node as EditorV2HistoryNodeLike;
	}

	return null;
}

function getChangeItems(changes: unknown): unknown[] {
	if (!changes) {
		return [];
	}

	if (Array.isArray(changes)) {
		return changes;
	}

	if (changes instanceof Set) {
		return Array.from(changes);
	}

	if (changes instanceof Map) {
		return Array.from(changes.values());
	}

	if (isObject(changes)) {
		return Object.values(changes);
	}

	return [];
}

function getDirtyChangedSection(dirtySections: unknown, sectionId: unknown): unknown {
	const dirtyEntry = getMapLikeValue(dirtySections, sectionId);

	if (!isObject(dirtyEntry)) {
		return undefined;
	}

	return getObjectProperty(dirtyEntry, "changedSection")
		?? getObjectProperty(dirtyEntry, "section")
		?? getObjectProperty(dirtyEntry, "after");
}

function getSectionText(section: unknown): string | undefined {
	if (typeof section === "string") {
		return section;
	}

	if (!isObject(section)) {
		return undefined;
	}

	const text = getObjectProperty(section, "text");

	if (typeof text === "string") {
		return text;
	}

	const after = getObjectProperty(section, "after");

	if (typeof after === "string") {
		return after;
	}

	const diff = getObjectProperty(section, "diff");

	if (diff instanceof EditorV2DiffWrapper && diff.diff) {
		return applyEditorV2Diffs("", convertDiffPayloadToDiffs(diff.diff));
	}

	const parts = getObjectProperty(section, "parts");

	if (Array.isArray(parts)) {
		const textParts = parts
		.map((part) => getSectionText(part))
		.filter((part): part is string => typeof part === "string");

		if (textParts.length > 0) {
			return textParts.join("");
		}
	}

	return undefined;
}

function getSectionSourcePrefix(section: unknown): string {
	if (!isObject(section)) {
		return "";
	}

	const prefix = getObjectProperty(section, "prefix");

	if (typeof prefix === "string") {
		return prefix;
	}

	const source = getObjectProperty(section, "source");

	if (isObject(source)) {
		const sourcePrefix = getObjectProperty(source, "prefix");

		if (typeof sourcePrefix === "string") {
			return sourcePrefix;
		}
	}

	return "";
}

function getSectionSourceSuffix(section: unknown): string {
	if (!isObject(section)) {
		return "";
	}

	const suffix = getObjectProperty(section, "suffix");

	if (typeof suffix === "string") {
		return suffix;
	}

	const source = getObjectProperty(section, "source");

	if (isObject(source)) {
		const sourceSuffix = getObjectProperty(source, "suffix");

		if (typeof sourceSuffix === "string") {
			return sourceSuffix;
		}
	}

	return "";
}

function convertDiffPayloadToDiffs(payload: EditorV2TextDiffPayload): EditorV2TextDiff[] {
	return payload.parts.map((part) => ({
		from: part.from,
		to: part.to,
		deleteText: part.delete,
		insertText: part.insert,
	}));
}

function isObject(value: unknown): value is Record<string, unknown> {
	return Boolean(value) && typeof value === "object";
}

function getObjectProperty(value: unknown, property: string): unknown {
	if (!isObject(value)) {
		return undefined;
	}

	return Reflect.get(value, property);
}

function getMapLikeValue(mapLike: unknown, key: unknown): unknown {
	if (!mapLike) {
		return undefined;
	}

	if (mapLike instanceof Map) {
		if (mapLike.has(key)) {
			return mapLike.get(key);
		}

		const normalizedKey = normalizeSectionId(key);

		if (normalizedKey !== undefined && mapLike.has(normalizedKey)) {
			return mapLike.get(normalizedKey);
		}

		const stringKey = String(key);

		if (mapLike.has(stringKey)) {
			return mapLike.get(stringKey);
		}

		const numberKey = Number(key);

		if (Number.isFinite(numberKey) && mapLike.has(numberKey)) {
			return mapLike.get(numberKey);
		}

		return undefined;
	}

	if (isObject(mapLike)) {
		const stringKey = String(key);

		if (Object.prototype.hasOwnProperty.call(mapLike, stringKey)) {
			return Reflect.get(mapLike, stringKey);
		}

		const normalizedKey = normalizeSectionId(key);

		if (
			normalizedKey !== undefined
			&& Object.prototype.hasOwnProperty.call(mapLike, String(normalizedKey))
		) {
			return Reflect.get(mapLike, String(normalizedKey));
		}
	}

	return undefined;
}

function toArray(value: unknown): unknown[] {
	if (Array.isArray(value)) {
		return value;
	}

	if (value instanceof Set) {
		return Array.from(value);
	}

	if (value instanceof Map) {
		return Array.from(value.values());
	}

	return [];
}

function normalizeSectionId(value: unknown): string | number | undefined {
	if (typeof value === "string" || typeof value === "number") {
		return value;
	}

	if (typeof value === "bigint") {
		const asNumber = Number(value);

		if (Number.isSafeInteger(asNumber)) {
			return asNumber;
		}

		return value.toString();
	}

	return undefined;
}

function visit(value: unknown, callback: (value: unknown) => void, seen = new WeakSet<object>()): void {
	callback(value);

	if (!isObject(value)) {
		return;
	}

	if (seen.has(value)) {
		return;
	}

	seen.add(value);

	if (value instanceof Map) {
		for (const [key, item] of value.entries()) {
			visit(key, callback, seen);
			visit(item, callback, seen);
		}

		return;
	}

	if (value instanceof Set) {
		for (const item of value.values()) {
			visit(item, callback, seen);
		}

		return;
	}

	if (Array.isArray(value)) {
		for (const item of value) {
			visit(item, callback, seen);
		}

		return;
	}

	for (const item of Object.values(value)) {
		visit(item, callback, seen);
	}
}