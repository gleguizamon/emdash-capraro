// Internal links written as text (menus are references; content links are plain hrefs).
// - Absolute links to the site's own domain (WordPress content: https://www.capraro.edu.ar/inscripciones/)
//   become internal paths, so they keep working on staging and after the launch.
// - On an English or German page, a link to a Spanish page goes to its published translation when there is
//   one (/inscripciones -> /de/anmeldung); otherwise it stays on the Spanish page.
import { getEmDashEntry, getTranslations } from "emdash";
import { DEFAULT_LOCALE, type Locale } from "../i18n/ui";

const OWN_DOMAIN = /^https?:\/\/(www\.)?capraro\.edu\.ar(?=\/|$)/i;
const FILE = /\.[a-z0-9]{2,5}$/i;

/** Own-domain absolute URL -> internal path ("/x/" -> "/x"); anything else unchanged */
export function toInternal(href: string): string {
	if (!OWN_DOMAIN.test(href)) return href;
	const path = href.replace(OWN_DOMAIN, "") || "/";
	return path.replace(/^([^?#]*?)\/+(?=$|[?#])/, (_, p: string) => p || "/");
}

/** Internal path of a page in `locale`, following its translation group; unchanged when not a page */
export async function localizeHref(href: string, locale: Locale): Promise<string> {
	const internal = toInternal(href);
	if (locale === DEFAULT_LOCALE || !internal.startsWith("/") || internal.startsWith("//")) return internal;
	const match = /^\/([^/?#]+)\/?([?#].*)?$/.exec(internal);
	if (!match || FILE.test(match[1])) return internal;
	const [, slug, rest = ""] = match;
	const { entry } = await getEmDashEntry("pages", decodeURIComponent(slug), { locale: DEFAULT_LOCALE });
	if (!entry) return internal;
	const { translations } = await getTranslations("pages", entry.data.id);
	const tr = translations?.find((x) => x.locale === locale && x.status === "published" && x.slug);
	return tr ? `/${locale}/${tr.slug}${rest}` : internal;
}
