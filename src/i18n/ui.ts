export const LOCALES = ["es", "en", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";

export const LOCALE_LABELS: Record<Locale, string> = {
	es: "Español",
	en: "English",
	de: "Deutsch",
};

const ui = {
	es: { "search.placeholder": "Buscar...", "notFound.title": "Página no encontrada", "notFound.home": "Volver al inicio", "lang.label": "Idioma" },
	en: { "search.placeholder": "Search...", "notFound.title": "Page not found", "notFound.home": "Back to home", "lang.label": "Language" },
	de: { "search.placeholder": "Suchen...", "notFound.title": "Seite nicht gefunden", "notFound.home": "Zur Startseite", "lang.label": "Sprache" },
} satisfies Record<Locale, Record<string, string>>;

export type UiKey = keyof (typeof ui)["es"];

export function isLocale(value: string | undefined): value is Locale {
	return !!value && (LOCALES as readonly string[]).includes(value);
}

export function toLocale(value: string | undefined): Locale {
	return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function t(locale: string | undefined, key: UiKey): string {
	return ui[toLocale(locale)][key];
}
