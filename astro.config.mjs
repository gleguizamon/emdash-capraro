import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	// Public address of the site: canonical, hreflang, sitemap and Open Graph URLs are built from it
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
	image: {
		layout: "constrained",
		responsiveStyles: true,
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
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
	devToolbar: { enabled: false },
});
