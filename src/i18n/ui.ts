export const LOCALES = ["es", "de", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";

/** Language names, each in its own language (the switcher shows them like that) */
export const LOCALE_LABELS: Record<Locale, string> = {
	es: "Español",
	en: "English",
	de: "Deutsch",
};

// Fixed texts of the site chrome (header, footer, 404, accessibility labels). Page content lives in EmDash;
// only strings that belong to the code (buttons, landmarks, screen reader texts) are kept here.
const ui = {
	es: {
		"crumbs.label": "Migas de pan",
		"crumbs.home": "Inicio",
		"toc.title": "En esta página",
		"form.choose": "Elegí una opción",
		"skip": "Saltar al contenido",
		"nav.top": "Idioma y accesos rápidos",
		"nav.main": "Principal",
		"nav.mainSheet": "Principal (menú)",
		"menu.open": "Menú",
		"menu.close": "Cerrar",
		"lang.label": "Idioma",
		"lang.unavailable": "No disponible en este idioma",
		"home": "inicio",
		"footer.label": "Pie de página",
		"footer.phone": "Tel.",
		"footer.rights": "Todos los derechos reservados.",
		"search.placeholder": "Buscar...",
		"notFound.title": "Página no encontrada",
		"notFound.home": "Volver al inicio",
	},
	en: {
		"crumbs.label": "Breadcrumbs",
		"crumbs.home": "Home",
		"toc.title": "On this page",
		"form.choose": "Choose an option",
		"skip": "Skip to content",
		"nav.top": "Language and quick links",
		"nav.main": "Main",
		"nav.mainSheet": "Main (menu)",
		"menu.open": "Menu",
		"menu.close": "Close",
		"lang.label": "Language",
		"lang.unavailable": "Not available in this language",
		"home": "home",
		"footer.label": "Footer",
		"footer.phone": "Phone",
		"footer.rights": "All rights reserved.",
		"search.placeholder": "Search...",
		"notFound.title": "Page not found",
		"notFound.home": "Back to home",
	},
	de: {
		"crumbs.label": "Brotkrumen",
		"crumbs.home": "Startseite",
		"toc.title": "Auf dieser Seite",
		"form.choose": "Bitte auswählen",
		"skip": "Zum Inhalt springen",
		"nav.top": "Sprache und Schnellzugriffe",
		"nav.main": "Hauptmenü",
		"nav.mainSheet": "Hauptmenü (Menü)",
		"menu.open": "Menü",
		"menu.close": "Schließen",
		"lang.label": "Sprache",
		"lang.unavailable": "In dieser Sprache nicht verfügbar",
		"home": "Startseite",
		"footer.label": "Fußzeile",
		"footer.phone": "Tel.",
		"footer.rights": "Alle Rechte vorbehalten.",
		"search.placeholder": "Suchen...",
		"notFound.title": "Seite nicht gefunden",
		"notFound.home": "Zur Startseite",
	},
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
