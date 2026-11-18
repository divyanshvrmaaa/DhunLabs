// Shape of one B-roll search result from /api/broll (Pixabay).
export interface BrollClip {
  id: number;
  /** Pixabay page, for the credit link. */
  page: string;
  user: string;
  duration: number;
  width: number;
  height: number;
  thumb: string;
  /** Small file for the preview grid. */
  preview: string;
  /** File used in the export (big enough for a 1080p frame, no bigger). */
  file: string;
  fileSize: number;
}
