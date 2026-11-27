// Landings: pages with their own design. The `pages` entry keeps the route, title, SEO and translations;
// its `template` field picks the design, and the texts, photos and links of that design live in one entry
// of the landing's own collection (landing_home, ...), translated like a page. No fallback: a landing
// without its data in the page's locale is not rendered in that locale.
import { getEmDashEntry } from "emdash";
import type { Locale } from "../i18n/ui";
import type { ImageValue } from "./media";
import { localizeHref } from "./links";

/** template value of a page -> collection and slug of its landing data */
export const LANDINGS = {
	home: { collection: "landing_home", slug: "home" },
	institucional: { collection: "landing_institucional", slug: "institucional" },
	niveles: { collection: "landing_niveles", slug: "niveles" },
} as const;

export type LandingKey = keyof typeof LANDINGS;

export function landingKey(template: unknown): LandingKey | null {
	return typeof template === "string" && template in LANDINGS ? (template as LandingKey) : null;
}

export async function loadLanding<T>(key: LandingKey, locale: Locale): Promise<T | null> {
	const { collection, slug } = LANDINGS[key];
	const { entry, fallbackLocale } = await getEmDashEntry(collection, slug, { locale });
	if (!entry || fallbackLocale) return null;
	return entry.data as T;
}

/** File field value (video, PDF) -> public URL */
export interface FileValue {
	id: string;
	src?: string;
	url?: string;
	filename?: string;
	mimeType?: string;
	meta?: { storageKey?: string };
}
export function fileUrl(file: FileValue | null | undefined): string | null {
	if (!file) return null;
	if (file.meta?.storageKey) return `/_emdash/api/media/file/${file.meta.storageKey}`;
	return file.url ?? file.src ?? null;
}

/** Internal links of a landing, written with the Spanish path, resolved for the page locale */
export async function hrefs<T extends Record<string, string | undefined>>(links: T, locale: Locale): Promise<T> {
	const entries = await Promise.all(
		Object.entries(links).map(async ([k, v]) => [k, v ? await localizeHref(v, locale) : v] as const),
	);
	return Object.fromEntries(entries) as T;
}

export const hasImage = (image: ImageValue | null | undefined): image is ImageValue => Boolean(image?.id || image?.src);
