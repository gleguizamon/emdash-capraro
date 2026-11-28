// Edge cache of the public pages (Astro route cache + Workers Cache, see astro.config.mjs and wrangler.jsonc).
// A rendered page shows much more than its own entry: the header and footer (menus, the `site` entry, site
// settings), the titles and URLs of other pages (breadcrumbs, links, language switch) and its landing data.
// So every page carries the tags of all of them, and EmDash purges those tags on every write from the admin:
// [collection, id] for content, emdash:menu:<name> for menus, emdash:settings for settings. Editing any page
// purges every cached page; the school edits rarely, so a full refill is cheap and never shows stale links.
// Must be called from the route (src/pages), not from a component: headers are sent before components render.
import type { AstroGlobal } from "astro";
import { LANDINGS } from "./landings";
import { MENU_NAMES } from "./site";

/** Edits purge the cache right away; maxAge only bounds what no purge covers (a replaced media file, a
 * redirect). swr serves the previous copy while the Worker renders the new one in the background. */
const MAX_AGE = 60 * 60 * 24;
const SWR = 60 * 60 * 24 * 7;

const TAGS = [
	"pages",
	"site",
	...Object.values(LANDINGS).map((l) => l.collection),
	...MENU_NAMES.map((name) => `emdash:menu:${name}`),
	"emdash:settings",
];

export function cachePage(Astro: AstroGlobal, hint?: { tags?: string[]; lastModified?: Date }) {
	if (!Astro.cache?.enabled) return;
	Astro.cache.set({ maxAge: MAX_AGE, swr: SWR, tags: [...TAGS, ...(hint?.tags ?? [])], lastModified: hint?.lastModified });
}
