import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	// Public address of the site, used by our own code (canonical and hreflang of the home). EmDash does not read it:
	// its sitemap, SEO URLs and email links use emdash({ siteUrl }), then EMDASH_SITE_URL, then Settings > General >
	// Site URL, then the setup address (http://localhost:4321 today).
	// TODO(launch): on the DNS switch add `siteUrl: "https://www.capraro.edu.ar"` to emdash() below. Not before: the
	// sign-in links in emails would point to the domain that still serves WordPress.
	site: "https://www.capraro.edu.ar",
	output: "server",
	// Clean URLs without trailing slash. In production Astro answers /x/ with a 301 to /x, so the old
	// WordPress URLs (all with a slash) keep their authority. In `astro dev` /x/ is a 404 instead.
	trailingSlash: "never",
	// Spanish is the default locale without prefix (WordPress URLs stay as they are); en and de live under
	// /en and /de. No prefixDefaultLocale: it breaks the EmDash admin. No fallback: a missing translation is
	// a 404 (see src/utils/pages.ts).
	i18n: {
		defaultLocale: "es",
		locales: ["es", "en", "de"],
	},
	adapter: cloudflare(),
	// Route cache on Workers Cache (wrangler.jsonc `cache`): pages, media files and /_image variants are served
	// from the Cloudflare data center nearest the visitor without running the Worker. EmDash purges by tag on
	// every admin write and never caches responses for signed-in users. Page tags and lifetime: src/utils/cache.ts.
	cache: { provider: cacheCloudflare() },
	image: {
		layout: "constrained",
		// Off: Tailwind owns image sizing (https://docs.astro.build/en/guides/images/). Astro's styles go in
		// @layer astro.images, which the build declares after Tailwind's layers, so their `height: auto` beat h-full.
		// `layout` still generates srcset and sizes.
		responsiveStyles: false,
	},
	// Self-hosted font (no request to Google), latin only. Figtree is the only family of the site; the
	// layout preloads it. Tailwind tokens in src/styles/global.css.
	fonts: [
		{
			name: "Figtree",
			cssVariable: "--font-figtree",
			provider: fontProviders.fontsource(),
			weights: ["300 700"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["system-ui", "sans-serif"],
		},
	],
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			// Public pages are shared through Workers Cache, editors included: the toolbar comes from a client script
			// and the edit view loads from an ?_edit URL that is never cached.
			toolbar: "client",
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
	devToolbar: { enabled: false },
});
