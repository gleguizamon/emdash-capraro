// Icons of the site, from @sanity/icons (the same set as the Studio). They are React components, but
// Icon.astro renders them on the server at build time (no client directive), so the page gets plain
// inline SVG and no JS. Only the icons listed here are used: to add one, map a name to a component
// (catalogue: https://icons.sanity.build). Names are kept from the first version of the design so
// content files don't change; where @sanity/icons has no exact match the closest one is used.
// Lives in a .ts file so content files can import the IconName type (tsc cannot read types exported
// from .astro files).
import {
  ActivityIcon,
  AddIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowTopRightIcon,
  BookIcon,
  CalendarIcon,
  CheckmarkCircleIcon,
  CheckmarkIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardIcon,
  ClockIcon,
  CloseIcon,
  DocumentIcon,
  DocumentPdfIcon,
  DocumentTextIcon,
  DownloadIcon,
  EarthAmericasIcon,
  EarthGlobeIcon,
  EnvelopeIcon,
  ImagesIcon,
  MenuIcon,
  MobileDeviceIcon,
  PinIcon,
  SearchIcon,
  TagIcon,
  TranslateIcon,
  UsersIcon,
} from "@sanity/icons";

export const ICONS = {
  "arrow-left": ArrowLeftIcon,
  "arrow-right": ArrowRightIcon,
  "arrow-up-right": ArrowTopRightIcon,
  "calendar-blank": CalendarIcon,
  "caret-down": ChevronDownIcon,
  "caret-left": ChevronLeftIcon,
  "caret-right": ChevronRightIcon,
  check: CheckmarkIcon,
  "clipboard-text": ClipboardIcon,
  clock: ClockIcon,
  compass: EarthGlobeIcon, // no compass in @sanity/icons
  "download-simple": DownloadIcon,
  "envelope-simple": EnvelopeIcon,
  "file-pdf": DocumentPdfIcon,
  "graduation-cap": BookIcon, // no graduation cap
  "instagram-logo": ImagesIcon, // no brand logos except LinkedIn: the link text says "Instagram"
  list: MenuIcon,
  "list-checks": CheckmarkCircleIcon,
  "magnifying-glass": SearchIcon,
  "map-pin": PinIcon,
  mountains: EarthAmericasIcon, // no mountains
  paperclip: DocumentIcon, // no paperclip: used for the CV attachment
  "person-simple-run": ActivityIcon, // no runner: used for sports
  phone: MobileDeviceIcon, // no phone handset
  plus: AddIcon,
  scroll: DocumentTextIcon,
  "t-shirt": TagIcon, // no t-shirt: used for the uniform
  translate: TranslateIcon,
  "users-three": UsersIcon,
  x: CloseIcon,
} as const;

export type IconName = keyof typeof ICONS;
