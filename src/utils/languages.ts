// Links of the language switch for the current page. A language links to the published translation of
// the page; without one it is shown disabled (never a link to a Spanish copy under /en or /de). The home
// page and its translations always live at the locale root (/, /en, /de).
import { getTranslations } from "emdash";
import { getRelativeLocaleUrl } from "astro:i18n";
import { LOCALES, LOCALE_LABELS, type Locale } from "../i18n/ui";

export interface LanguageLink {
	locale: Locale;
	code: string;
	label: string;
	href: string | null;
	current: boolean;
}

const noTrailingSlash = (href: string) => href.replace(/(.)\/$/, "$1");

export async function languageLinks(
	current: Locale,
	content: { collection: string; id: string } | undefined,
	isHome: boolean,
): Promise<LanguageLink[]> {
	const slugs = new Map<string, string>();
	if (content) {
		const { translations } = await getTranslations(content.collection, content.id);
		for (const tr of translations ?? []) {
			if (tr.status === "published" && tr.slug) slugs.set(tr.locale, tr.slug);
		}
	}
	return LOCALES.map((locale) => {
		const slug = slugs.get(locale);
		const href = slug ? noTrailingSlash(getRelativeLocaleUrl(locale, isHome ? "/" : `/${slug}`)) : null;
		return {
			locale,
			code: locale.toUpperCase(),
			label: LOCALE_LABELS[locale],
			href: locale === current && !href ? null : href,
			current: locale === current,
		};
	});
}
