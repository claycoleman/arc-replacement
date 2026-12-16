export const READING_LIST_URL = 'archway://reading-list/';
export const ReadingListChannel = {
  list: 'archway-reading-list:list',
  read: 'archway-reading-list:read',
  remove: 'archway-reading-list:remove',
  changed: 'archway-reading-list:changed',
} as const;
export interface ReadingEntry {
  id: string;
  url: string;
  title: string;
  addedAt: number;
  read: boolean;
}
interface ReadingListView {
  entries: ReadingEntry[];
  writable: boolean;
}
export interface ReadingListApi {
  list(query: string, status: string): Promise<ReadingListView | null>;
  setRead(id: string, read: boolean): Promise<boolean>;
  remove(id: string): Promise<boolean>;
  onChange(listener: () => void): () => void;
}
export function readingUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
