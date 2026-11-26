// The content layer: loads content/ once, cross-checks it against src/config/bodies.ts, resolves unfinished
// (TBA) links and files, and exposes typed text to the pages and the #sky-text JSON for the canvas.
import { join } from "node:path";
import { getCollection, render, type CollectionEntry } from "astro:content";
import { BODIES, type BodyDef } from "../config/bodies.ts";
import type { SkyRoutes } from "../sky/routes.ts";
import type { SkyText } from "../sky/text.ts";
import { imageSize, type Size } from "./image-size.ts";
import { findPending, formatPending, pendingReason } from "./pending.ts";

type Site = CollectionEntry<"site">["data"];
type RenderedBody = Awaited<ReturnType<typeof render>>["Content"];

export interface Link {
	label: string;
	// undefined while the link is TBA or its file is missing: render the label as text plus "Coming soon"
	url: string | undefined;
}

export interface Section {
	// Which body this section belongs to
	body: BodyDef;
	// File name without .md (research pages are /research/<slug>)
	slug: string;
	// The page's URL path, e.g. /about or /research/meteors
	path: string;
	title: string;
	hoverName: string;
	designation: string;
	discovered: string;
	cls: string;
	subclass: string | undefined;
	observers: string | undefined;
	lede: string;
	readings: { label: string; value: string }[];
	outputs: string[];
	tools: string | undefined;
	// size: the image file's own width and height (px), for the img attributes
	figure: { image: string | undefined; caption: string; size: Size | undefined };
	// The CV's "The full CV is [available as a PDF]." sentence
	pdf?: { before: string; linkText: string; after: string; url: string | undefined };
	// Words in the lede that jump down to the PDF sentence (CV)
	ledeLink?: string;
	// Research: a full-report PDF shown after the Outputs sentence (url undefined while TBA or missing)
	report?: { linkText: string; url: string | undefined };
	Content: RenderedBody;
}

export interface LogEntry {
	id: string;
	body: BodyDef | undefined;
	title: string;
	dates: string;
	role: string;
	text: string;
	hoverName: string | undefined;
	designation: string | undefined;
}

export interface SiteContent {
	site: Site;
	photography: Link;
	footerLinks: Link[];
	about: Section;
	cv: Section;
	// In dropdown order (the `order` field)
	research: Section[];
	logbook: { title: string; path: string; entries: LogEntry[] };
	// The landing page's path
	home: string;
	// The site's address (https://…), or undefined while site_url is TBA
	siteUrl: string | undefined;
	// Every page's path, landing first (sitemap.xml)
	pagePaths: string[];
	skyText: SkyText;
	// Every URL and the body it opens, for the canvas router (the one place slugs meet body ids)
	routes: SkyRoutes;
}

const ROOT = process.cwd();

// Site paths honour Astro's base (astro.config.mjs), which is "/" unless the site is served from a sub-folder
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");
const HOME = BASE || "/";
const pagePath = (p: string) => BASE + p;
// A file in public/ as a site path (favicons, the link-preview image)
export const publicPath = (p: string): string => BASE + p;
// URL path of each kind of page (01-BRIEF.md "Routing")
const ABOUT_PATH = "/about";
const CV_PATH = "/cv";
const LOGBOOK_PATH = "/logbook";
const RESEARCH_PREFIX = "/research/";

// A link or file value, or undefined if it is TBA or a missing local file
function usable(value: string | undefined): string | undefined {
	return value && !pendingReason(ROOT, value) ? value : undefined;
}

// A figure's image, if it is ready (not TBA, file present), with its size read from the file in public/
function figureOf(f: { image?: string | undefined; caption: string }): Section["figure"] {
	const image = usable(f.image);
	return { image, caption: f.caption, size: image ? imageSize(join(ROOT, "public", image)) : undefined };
}

async function toSection(
	entry: CollectionEntry<"pages"> | CollectionEntry<"research">,
	body: BodyDef,
): Promise<Section> {
	const d = entry.data;
	const { Content } = await render(entry);
	const slug = entry.id.replace(/^research\//, "");
	const path =
		body.type === "research"
			? pagePath(RESEARCH_PREFIX + slug)
			: pagePath(body.type === "about" ? ABOUT_PATH : CV_PATH);
	const section: Section = {
		body,
		slug,
		path,
		title: d.title,
		hoverName: "hover_name" in d ? d.hover_name : d.title,
		designation: d.designation,
		discovered: d.discovered,
		cls: d.class,
		subclass: d.subclass,
		observers: d.observers,
		lede: d.lede,
		readings: d.readings,
		outputs: d.outputs,
		tools: d.tools,
		figure: figureOf(d.figure),
		Content,
	};
	if ("pdf_sentence_before" in d && d.pdf_link_text && d.pdf_sentence_before) {
		section.pdf = {
			before: d.pdf_sentence_before,
			linkText: d.pdf_link_text,
			after: d.pdf_sentence_after ?? "",
			url: usable(d.pdf),
		};
		if (d.lede_link_text) section.ledeLink = d.lede_link_text;
	}
	// research: an optional full report after the Outputs sentence, hidden while pdf is empty
	if ("body" in d && d.pdf && d.pdf_link_text)
		section.report = { linkText: d.pdf_link_text, url: usable(d.pdf) };
	return section;
}

// Every body needs exactly one content entry, and every entry's body must exist with the right type
function crossCheck(
	pages: CollectionEntry<"pages">[],
	research: CollectionEntry<"research">[],
	entries: { id: string; body?: string | undefined }[],
): string[] {
	const errors: string[] = [];
	const claims = new Map<string, string[]>();
	const claim = (bodyId: string, by: string) => claims.set(bodyId, [...(claims.get(bodyId) ?? []), by]);
	for (const p of pages) claim(p.id, `content/${p.id}.md`);
	for (const r of research) claim(r.data.body, `content/${r.id}.md (body: ${r.data.body})`);
	for (const e of entries)
		if (e.body) claim(e.body, `content/logbook.md entry "${e.id}" (body: ${e.body})`);
	for (const b of BODIES) {
		const by = claims.get(b.id) ?? [];
		if (by.length === 0) errors.push(`body "${b.id}" in src/config/bodies.ts has no content entry`);
		if (by.length > 1) errors.push(`body "${b.id}" is claimed by more than one file: ${by.join("; ")}`);
	}
	const expected: Record<string, BodyDef["type"]> = {};
	for (const p of pages) expected[p.id] = p.id === "about" ? "about" : "cv";
	for (const r of research) expected[r.data.body] = "research";
	for (const e of entries) if (e.body) expected[e.body] = "log";
	for (const [id, by] of claims) {
		const b = BODIES.find((x) => x.id === id);
		if (!b) errors.push(`${by.join("; ")} points at body "${id}", which is not in src/config/bodies.ts`);
		else if (b.type !== expected[id])
			errors.push(`${by[0]} points at body "${id}", but that body has type "${b.type}"`);
	}
	const orders = research.map((r) => r.data.order);
	if (new Set(orders).size !== orders.length)
		errors.push("research files must each have a different `order`");
	return errors;
}

let warned = false;
// The pending (TBA) report: warnings on a normal build, a failure with TBA_STRICT=1 (the launch gate)
function reportPending(): void {
	if (warned) return;
	warned = true;
	const items = findPending(ROOT);
	if (!items.length) return;
	const report = `${items.length} item(s) still to be added (shown as "Coming soon"):\n${formatPending(items)}`;
	if (process.env.TBA_STRICT === "1") throw new Error(`TBA_STRICT: ${report}`);
	console.warn(
		`[tba] ${report}\n[tba] Run npm run tba for the full list, including content/to-be-added.md.`,
	);
}

let cache: Promise<SiteContent> | null = null;

export function loadContent(): Promise<SiteContent> {
	cache ??= load();
	return cache;
}

async function load(): Promise<SiteContent> {
	const [siteEntry] = await getCollection("site");
	const [logEntry] = await getCollection("logbook");
	if (!siteEntry) throw new Error("content/site.md is missing");
	if (!logEntry) throw new Error("content/logbook.md is missing");
	const pages = await getCollection("pages");
	const research = await getCollection("research");
	const errors = crossCheck(pages, research, logEntry.data.entries);
	if (errors.length)
		throw new Error("content/ does not match src/config/bodies.ts:\n  " + errors.join("\n  "));
	reportPending();

	const bodyOf = (id: string) => BODIES.find((b) => b.id === id)!;
	const page = (id: string) => pages.find((p) => p.id === id)!;
	const about = await toSection(page("about"), bodyOf("about"));
	const cv = await toSection(page("cv"), bodyOf("cv"));
	const researchSections = await Promise.all(
		[...research]
			.sort((a, b) => a.data.order - b.data.order)
			.map((r) => toSection(r, bodyOf(r.data.body))),
	);
	const site = siteEntry.data;
	const entries: LogEntry[] = logEntry.data.entries.map((e) => ({
		id: e.id,
		body: e.body ? bodyOf(e.body) : undefined,
		title: e.title,
		dates: e.dates,
		role: e.role,
		text: e.text,
		hoverName: e.hover_name,
		designation: e.designation,
	}));

	const labels: Record<string, { name: string; designation: string }> = {};
	for (const s of [about, cv, ...researchSections])
		labels[s.body.id] = { name: s.hoverName, designation: s.designation };
	for (const e of entries)
		if (e.body && e.hoverName && e.designation)
			labels[e.body.id] = { name: e.hoverName, designation: e.designation };

	// Routes: section pages by path; log bodies open /logbook#<entry id>
	const logPath = pagePath(LOGBOOK_PATH);
	const firstLog = BODIES.find((b) => b.type === "log");
	if (!firstLog) throw new Error("src/config/bodies.ts needs at least one log body for /logbook");
	const pagesByPath: Record<string, string> = {};
	const bodyUrls: Record<string, string> = {};
	for (const s of [about, cv, ...researchSections]) {
		pagesByPath[s.path] = s.body.id;
		bodyUrls[s.body.id] = s.path;
	}
	const logEntries: Record<string, string | null> = {};
	for (const e of entries) {
		logEntries[e.id] = e.body?.id ?? null;
		if (e.body) bodyUrls[e.body.id] = `${logPath}#${e.id}`;
	}

	return {
		site,
		home: HOME,
		siteUrl: usable(site.site_url),
		pagePaths: [HOME, about.path, ...researchSections.map((r) => r.path), cv.path, logPath],
		routes: {
			home: HOME,
			pages: pagesByPath,
			logbook: { path: logPath, body: firstLog.id, entries: logEntries },
			bodies: bodyUrls,
		},
		photography: { label: site.footer_photography_label, url: usable(site.footer_photography_url) },
		footerLinks: site.footer_links.map((l) => ({ label: l.label, url: usable(l.url) })),
		about,
		cv,
		research: researchSections,
		logbook: { title: logEntry.data.title, path: logPath, entries },
		skyText: {
			bodies: labels,
			hints: {
				desktop: site.hint_desktop,
				touchPull: site.hint_touch_pull,
				touchThrow: site.hint_touch_throw,
			},
		},
	};
}
