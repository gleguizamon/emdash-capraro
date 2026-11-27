import { getEmDashEntry, getTranslations } from "emdash";
import type { Locale } from "../i18n/ui";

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
