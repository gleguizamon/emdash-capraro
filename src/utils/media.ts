// Shape of an EmDash image field value (see emdash-env.d.ts). Kept here so components outside a collection
// type (ui/PhotoFrame, the header logo) can type their props.
export interface ImageValue {
	id: string;
	src?: string;
	alt?: string;
	caption?: string;
	width?: number;
	height?: number;
	filename?: string;
	mimeType?: string;
	blurhash?: string;
	dominantColor?: string;
	focalX?: number;
	focalY?: number;
	provider?: string;
	meta?: Record<string, unknown>;
}
