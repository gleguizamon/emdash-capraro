// One sitemap at /sitemap.xml with every page, instead of EmDash's index pointing to /sitemap-pages.xml.
// EmDash skips its own /sitemap.xml when the site defines one, and its handler for a collection sitemap
// (URLs, lastmod, hreflang alternates, noindex pages left out) is reused as is for `pages`, the only
// collection with public URLs. One file holds up to 50,000 URLs: far more than the site has.
// The Spanish home is the page "inicio", but it lives at / (/inicio is a 301), so its URL is rewritten.
import type { APIRoute } from "astro";
import { GET as collectionSitemap } from "emdash/internal/routes/sitemap-_collection_.xml";
import { HOME_SLUG } from "../utils/pages";

export const prerender = false;

const HOME_URL = new RegExp(`(https?://[^<"/]+)/${HOME_SLUG}(?=[<"])`, "g");

export const GET: APIRoute = async (context) => {
	const response = await collectionSitemap({ ...context, params: { collection: "pages" } });
	if (!response.ok) return response;
	const xml = (await response.text()).replace(HOME_URL, "$1/");
	return new Response(xml, { status: response.status, headers: response.headers });
};
