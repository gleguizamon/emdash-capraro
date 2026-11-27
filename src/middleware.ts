// Clean URLs: every public page lives without a trailing slash (/inscripciones, not /inscripciones/).
// WordPress URLs ended with one, so they get a 301 to the clean URL: links and search results keep their
// authority. EmDash routes (admin, API, media), Astro assets and the home ("/") are left alone.
import { defineMiddleware } from "astro:middleware";

const SKIP = /^\/(?:_emdash|_image|_astro|_server-islands)(?:\/|$)/;

export const onRequest = defineMiddleware((context, next) => {
	const { pathname, search } = context.url;
	const method = context.request.method;
	if ((method === "GET" || method === "HEAD") && pathname.length > 1 && pathname.endsWith("/") && !SKIP.test(pathname)) {
		return context.redirect(`${pathname.replace(/\/+$/, "") || "/"}${search}`, 301);
	}
	return next();
});
