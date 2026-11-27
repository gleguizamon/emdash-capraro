import { getEmDashEntry } from "emdash";
import type { Locale } from "../i18n/ui";

/** Load a page in exactly one locale. No fallback: a missing translation returns null (404). */
export async function loadPage(slug: string, locale: Locale) {
	const { entry, fallbackLocale, cacheHint } = await getEmDashEntry("pages", slug, { locale });
	if (!entry || fallbackLocale) return null;
	return { page: entry, cacheHint };
}

export type LoadedPage = NonNullable<Awaited<ReturnType<typeof loadPage>>>["page"];
