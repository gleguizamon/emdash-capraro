// Replaces EmDash's per-collection sitemaps: the site has a single /sitemap.xml (see sitemap.xml.ts).
// /sitemap-pages.xml answers 301 to it, in case a crawler kept the old address; anything else is a 404.
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = ({ params, redirect }) =>
	params.collection === "pages" ? redirect("/sitemap.xml", 301) : new Response(null, { status: 404 });
