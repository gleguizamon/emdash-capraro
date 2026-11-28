// Internal links written as text (menus are references; content links are plain hrefs).
// - Internal paths lose their trailing slash (clean URLs, see src/middleware.ts).
// - Absolute links to the site's own domain (WordPress content: https://www.capraro.edu.ar/inscripciones/)
//   become internal paths, so they keep working on staging and after the launch.
// - On an English or German page, a link to a Spanish page goes to its published translation when there is
//   one (/inscripciones -> /de/anmeldung); otherwise it stays on the Spanish page.
import { getEmDashEntry, getTranslations } from "emdash";
import { DEFAULT_LOCALE, type Locale } from "../i18n/ui";

const OWN_DOMAIN = /^https?:\/\/(www\.)?capraro\.edu\.ar(?=\/|$)/i;
const FILE = /\.[a-z0-9]{2,5}$/i;

/** Own-domain absolute URL -> internal path; every internal path loses its trailing slash ("/x/" -> "/x") */
export function toInternal(href: string): string {
	const path = OWN_DOMAIN.test(href) ? href.replace(OWN_DOMAIN, "") || "/" : href;
	if (!path.startsWith("/") || path.startsWith("//")) return path;
	return path.replace(/^([^?#]*?)\/+(?=$|[?#])/, (_, p: string) => p || "/");
}

/** Internal path of a page in `locale`, following its translation group; unchanged when not a page */
export async function localizeHref(href: string, locale: Locale): Promise<string> {
	const internal = toInternal(href);
	if (locale === DEFAULT_LOCALE || !internal.startsWith("/") || internal.startsWith("//")) return internal;
	// The page slug is the whole path: one segment or a nested WordPress path (propuesta-educativa/nuestras-aulas)
	const match = /^\/([^?#]+?)\/?([?#].*)?$/.exec(internal);
	if (!match || FILE.test(match[1]) || match[1].startsWith("_")) return internal;
	const [, slug, rest = ""] = match;
	const { entry } = await getEmDashEntry("pages", decodeURIComponent(slug), { locale: DEFAULT_LOCALE });
	if (!entry) return internal;
	const { translations } = await getTranslations("pages", entry.data.id);
	const tr = translations?.find((x) => x.locale === locale && x.status === "published" && x.slug);
	return tr ? `/${locale}/${tr.slug}${rest}` : internal;
}
