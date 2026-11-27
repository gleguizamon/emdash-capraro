import { getEmDashEntry, getTranslations } from "emdash";
import type { Locale } from "../i18n/ui";
import { landingKey, loadLanding, type LandingKey } from "./landings";

/** Load a page in exactly one locale. No fallback: a missing translation returns null (404). */
export async function loadPage(slug: string, locale: Locale) {
	const { entry, fallbackLocale, cacheHint } = await getEmDashEntry("pages", slug, { locale });
	if (!entry || fallbackLocale) return null;
	return { page: entry, cacheHint };
}

export type LoadedPage = NonNullable<Awaited<ReturnType<typeof loadPage>>>["page"];

/** Slug of the Spanish home page. Its translations (any slug) render at /en/ and /de/. */
export const HOME_SLUG = "inicio";

/** Load the home page in one locale through its translation group. No fallback. */
export async function loadHome(locale: Locale) {
	if (locale === "es") return loadPage(HOME_SLUG, locale);
	const source = await loadPage(HOME_SLUG, "es");
	if (!source) return null;
	const { translations } = await getTranslations("pages", source.page.data.id);
	const tr = translations?.find((x) => x.locale === locale && x.status === "published" && x.slug);
	return tr?.slug ? loadPage(tr.slug, locale) : null;
}

/** Slug of the Spanish version of a page (its translation group), for the landings keyed by page */
async function spanishSlug(page: LoadedPage, locale: Locale): Promise<string | undefined> {
	if (locale === "es") return page.id;
	const { translations } = await getTranslations("pages", page.data.id);
	return translations?.find((x) => x.locale === "es")?.slug ?? undefined;
}

/** What a loaded page renders: its landing design (with the landing data) or the generic page */
export type PageView =
	| { kind: "generic"; page: LoadedPage }
	| { kind: "landing"; key: LandingKey; page: LoadedPage; data: Record<string, unknown> };

/** null when the page is a landing whose data is missing in `locale` (the route answers 404) */
export async function resolveView(page: LoadedPage, locale: Locale): Promise<PageView | null> {
	const key = landingKey((page.data as { template?: unknown }).template);
	if (!key) return { kind: "generic", page };
	const data = await loadLanding<Record<string, unknown>>(key, locale, await spanishSlug(page, locale));
	return data ? { kind: "landing", key, page, data } : null;
}
