import handler, {
  createScheduledHandler,
  PluginBridge,
} from "@emdash-cms/cloudflare/worker";

export { PluginBridge };

// Image variants (/_image) in Workers Cache. EmDash puts them in the route cache only with Astro's stock sharp
// service, and on Cloudflare the adapter uses its own (image-service-workerd), so every variant was transformed
// again on every request (~1.5 s each). A variant of one of our own media files is cached here for a year with the
// tag EmDash purges when that file is replaced or deleted (emdash:media:<storage key>), like EmDash would do.
const MEDIA_FILE_PATH = "/_emdash/api/media/file/";
const MEDIA_MAX_AGE = 31536000;
const SAFE_KEY = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

function mediaKeyOfVariant(url: URL): string | null {
  if (url.pathname !== "/_image") return null;
  const href = url.searchParams.get("href");
  if (!href) return null;
  let source: URL;
  try {
    source = new URL(href, url.origin);
  } catch {
    return null;
  }
  if (source.origin !== url.origin || !source.pathname.startsWith(MEDIA_FILE_PATH)) return null;
  const key = source.pathname.slice(MEDIA_FILE_PATH.length);
  return SAFE_KEY.test(key) ? key : null;
}

function cacheImageVariant(request: Request, response: Response): Response {
  if (request.method !== "GET" || response.status !== 200 || response.headers.has("Set-Cookie")) return response;
  const key = mediaKeyOfVariant(new URL(request.url));
  if (!key) return response;
  const cached = new Response(response.body, response);
  cached.headers.set("Cloudflare-CDN-Cache-Control", `public, max-age=${MEDIA_MAX_AGE}`);
  cached.headers.set("Cache-Tag", `emdash:media:${key}`);
  return cached;
}

export default {
  ...handler,
  async fetch(request, env, ctx) {
    return cacheImageVariant(request, await handler.fetch!(request, env, ctx));
  },
  scheduled: createScheduledHandler(),
} satisfies ExportedHandler<Env>;
