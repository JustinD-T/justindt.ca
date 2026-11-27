// Content collections: every visible word comes from the files in content/ (docs/03-CONTENT.md).
// Schemas are strict, so a missing, misspelled, or unexpected field fails the build and names the file and field.
// (Astro 5+ reads this file from src/content.config.ts; the brief's older src/content/config.ts path is not used.)
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// The exact value that marks an unfinished link or file (rendered as "Coming soon")
export const TBA = "TBA";

// Required text. YAML turns 2006 into a number, so numbers are accepted and kept as text.
const text = z
	.union([z.string(), z.number()])
	.transform((v) => String(v).trim())
	.pipe(z.string().min(1, "must not be empty"));
// Optional text: an empty value (subclass:) hides its row
const optionalText = z
	.union([z.string(), z.number()])
	.nullish()
	.transform((v) =>
		v === null || v === undefined || String(v).trim() === "" ? undefined : String(v).trim(),
	);
// A link: https://, mailto:, a site path starting with /, or TBA
const link = z
	.string()
	.trim()
	.refine(
		(v) => v === TBA || /^(https?:\/\/|mailto:|\/)/.test(v),
		"must start with https://, mailto: or /, or be TBA",
	);
// A file in public/ (path starting with /), TBA, or empty
const file = z
	.string()
	.nullish()
	.transform((v) => (v?.trim() ? v.trim() : undefined))
	.refine(
		(v) => v === undefined || v === TBA || v.startsWith("/"),
		"must be a path starting with / (a file in public/), or TBA",
	);

const reading = z.strictObject({ label: text, value: text });

// Fields every section page shares (About, CV, research projects)
const section = {
	title: text,
	designation: text,
	discovered: text,
	class: text,
	subclass: optionalText,
	observers: optionalText,
	lede: text,
	readings: z
		.array(reading)
		.nullish()
		.transform((v) => v ?? []),
	outputs: z
		.array(text)
		.nullish()
		.transform((v) => v ?? []),
	tools: optionalText,
	figure: z.strictObject({ image: file, caption: text }),
};

const site = defineCollection({
	loader: glob({ pattern: "site.md", base: "./content" }),
	schema: z.strictObject({
		name: text,
		tagline_primary: text,
		tagline_secondary: text,
		meta_title: text,
		meta_title_suffix: z.string(),
		meta_description: text,
		// the site's address (https://…, no path), or TBA until the domain is known
		site_url: z
			.string()
			.trim()
			.refine(
				(v) => v === TBA || /^https?:\/\/[^/\s]+\/?$/.test(v),
				"must be the site's address like https://example.com (no path), or TBA",
			),
		nav_label: text,
		nav_about: text,
		nav_research: text,
		nav_cv: text,
		nav_logbook: text,
		back_label: text,
		label_designation: text,
		label_discovered: text,
		label_class: text,
		label_subclass: text,
		label_observers: text,
		label_outputs: text,
		label_tools: text,
		figure_prefix: text,
		footer_photography_label: text,
		footer_photography_url: link,
		footer_links: z.array(z.strictObject({ label: text, url: link })),
		tba_label: text,
		tba_title: text,
		theme_to_light: text,
		theme_to_dark: text,
		hint_desktop: text,
		hint_touch_pull: text,
		hint_touch_throw: text,
		hint_comet: text,
		touch_gravity: text,
		touch_comet: text,
		canvas_label: text,
		touch_switch_label: text,
	}),
});

// About and CV. The CV also carries its PDF sentence; those four fields go together.
const pages = defineCollection({
	loader: glob({ pattern: ["about.md", "cv.md"], base: "./content" }),
	schema: z
		.strictObject({
			...section,
			hover_name: text,
			pdf: file,
			pdf_sentence_before: optionalText,
			pdf_link_text: optionalText,
			pdf_sentence_after: z.string().nullish(),
			// words in the lede that link down to the PDF sentence (owner request, CV)
			lede_link_text: optionalText,
		})
		.refine(
			(p) => (p.pdf_link_text === undefined) === (p.pdf_sentence_before === undefined),
			"pdf_sentence_before and pdf_link_text go together",
		)
		.refine((p) => !p.lede_link_text || p.lede.includes(p.lede_link_text), {
			message: "lede_link_text must be words that appear in the lede",
			path: ["lede_link_text"],
		})
		.refine((p) => !p.lede_link_text || p.pdf_link_text, {
			message: "lede_link_text links to the PDF sentence, so the page needs one",
			path: ["lede_link_text"],
		}),
});

const research = defineCollection({
	loader: glob({ pattern: "research/*.md", base: "./content" }),
	schema: z
		.strictObject({
			...section,
			// must match a research body id in src/config/bodies.ts (checked in src/lib/content.ts)
			body: text,
			order: z.number().int().positive(),
			// optional full report after the Outputs sentence (owner request); empty hides it
			pdf: file,
			pdf_link_text: optionalText,
		})
		.refine((r) => !r.pdf || r.pdf_link_text, {
			message: "a research pdf needs pdf_link_text (the words shown as the link)",
			path: ["pdf_link_text"],
		}),
});

const logEntry = z
	.strictObject({
		id: z
			.string()
			.regex(/^[a-z0-9-]+$/, "use lowercase letters, digits and hyphens only (it appears in the URL)"),
		body: optionalText,
		hover_name: optionalText,
		designation: optionalText,
		title: text,
		dates: text,
		role: text,
		text: text,
	})
	.refine(
		(e) => !e.body || (e.hover_name && e.designation),
		"an entry with a body needs hover_name and designation",
	);

const logbook = defineCollection({
	loader: glob({ pattern: "logbook.md", base: "./content" }),
	schema: z.strictObject({
		title: text,
		entries: z
			.array(logEntry)
			.min(1)
			.refine((es) => new Set(es.map((e) => e.id)).size === es.length, "entry ids must be unique"),
	}),
});

export const collections = { site, pages, research, logbook };
