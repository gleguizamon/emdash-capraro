// Data of the site chrome (header and footer), read from EmDash in the locale of the page:
// - the `site` entry "global" (logo, address, phones, header button), translated like a page; a locale
//   without its own translation shows the Spanish one (chrome data is not indexable content, so a fallback
//   is fine here, unlike pages);
// - the menus "principal-izquierda", "principal-derecha", "barra-superior" and "pie" (footer columns:
//   top-level items are the column titles, their children the links). Menu items point to pages, so EmDash
//   resolves each URL to the page of the current locale and leaves out pages without a translation.
import { getEmDashEntry, getEmDashReferences, getMenu, getSiteSettings } from "emdash";
import type { MenuItem } from "emdash";
import { DEFAULT_LOCALE, type Locale } from "../i18n/ui";
import type { ImageValue } from "./media";

const SITE_SLUG = "global";

/** Profiles the footer links to (Settings > Social). The school enters full addresses, used as they are */
const SOCIAL_PROFILES = [
	["instagram", "Instagram"],
	["facebook", "Facebook"],
	["youtube", "YouTube"],
	["linkedin", "LinkedIn"],
] as const;

/** Menus of the header and footer, also the cache tags of every page (src/utils/cache.ts) */
export const MENU_NAMES = ["principal-izquierda", "principal-derecha", "barra-superior", "pie"] as const;

export interface SiteData {
	logo_mark?: ImageValue;
	logo_on_dark?: ImageValue;
	cta_label?: string;
	announcement?: string;
	announcement_href?: string;
	/** One line per row. The contact data below is the only copy: header, footer and Contacto read it from here */
	address?: string;
	phones?: { display?: string; tel?: string }[];
	map_google_url?: string;
	map_osm_url?: string;
	email?: string;
	hours?: string;
	footer_note?: string;
	not_found_title?: string;
	not_found_eyebrow?: string;
	not_found_heading?: string;
	not_found_text?: string;
	not_found_translations?: { lang?: string; text?: string }[];
	not_found_primary_label?: string;
	not_found_primary_href?: string;
	not_found_secondary_label?: string;
	not_found_secondary_href?: string;
	not_found_links_label?: string;
}

export interface SiteChrome {
	siteName: string;
	tagline?: string;
	data: SiteData;
	/** School profiles of Settings > Social that hold a full address, in footer order */
	social: { label: string; href: string }[];
	cta: { label: string; href: string } | null;
	menus: { left: MenuItem[]; right: MenuItem[]; top: MenuItem[]; footer: MenuItem[] };
}

/** The `site` entry in `locale`; the Spanish one while that locale has no translation */
export async function getSiteData(locale: Locale): Promise<SiteData> {
	const { entry } = await getEmDashEntry("site", SITE_SLUG, { locale });
	return (entry?.data ?? {}) as SiteData;
}

/** href of the page the header button points to, in `locale` (Spanish when it has no translation yet) */
async function ctaHref(locale: Locale): Promise<string | null> {
	for (const l of locale === DEFAULT_LOCALE ? [locale] : [locale, DEFAULT_LOCALE]) {
		const { entries } = await getEmDashReferences("site", SITE_SLUG, "cta_page", { locale: l, limit: 1 });
		const target = entries?.[0];
		if (target) return `/${target.id}`;
	}
	return null;
}

export async function getSiteChrome(locale: Locale): Promise<SiteChrome> {
	const [settings, data, left, right, top, footer, href] = await Promise.all([
		getSiteSettings(),
		getSiteData(locale),
		getMenu("principal-izquierda", { locale }),
		getMenu("principal-derecha", { locale }),
		getMenu("barra-superior", { locale }),
		getMenu("pie", { locale }),
		ctaHref(locale),
	]);
	return {
		siteName: settings?.title ?? "",
		tagline: settings?.tagline ?? undefined,
		data,
		social: SOCIAL_PROFILES.flatMap(([key, label]) => {
			const href = settings?.social?.[key]?.trim();
			return href && /^https?:\/\//.test(href) ? [{ label, href }] : [];
		}),
		cta: data.cta_label && href ? { label: data.cta_label, href } : null,
		menus: {
			left: left?.items ?? [],
			right: right?.items ?? [],
			top: top?.items ?? [],
			footer: footer?.items ?? [],
		},
	};
}

const cleanPath = (p: string) => p.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";

/** True when `pathname` is the item's page or one of its children (e.g. every level page for "Niveles") */
export function isCurrent(item: MenuItem, pathname: string): boolean {
	const path = cleanPath(pathname);
	return [item, ...item.children].some((i) => i.url && !i.url.startsWith("#") && cleanPath(i.url) === path);
}
