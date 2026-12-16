export const BOOSTS_URL = 'archway://boosts/';
export const BoostChannel = {
  list: 'archway-boosts:list',
  save: 'archway-boosts:save',
  remove: 'archway-boosts:remove',
  changed: 'archway-boosts:changed',
  darkFetch: 'archway-boosts:dark-fetch',
  darkStart: 'archway-boosts:dark-start',
  darkTone: 'archway-boosts:dark-tone',
} as const;
export const DARK_WORLD = 1030;
export const DARK_FETCH_KEY = 'archwayDarkFetch';
export const DARK_TONE_KEY = 'archwayDarkTone';
export const DARK_BACKGROUND = '#1e1f21';
export const DARK_TEXT = '#e8e6e3';
export const DARK_BORDER = '#3f4246';
export const DARK_EARLY_STYLE_ID = 'archway-dark-early';
export interface DarkStart {
  code: string;
  tone: string;
}
export interface DarkFetchResult {
  status: number;
  type: string;
  body: Uint8Array;
}
export const BOOST_FONTS = ['system', 'serif', 'mono'] as const;
export type BoostFont = (typeof BOOST_FONTS)[number];
export interface Boost {
  enabled: boolean;
  accent: string | null;
  background: string | null;
  font: BoostFont | null;
  hidden: string[];
  css: string;
}
export interface BoostSite {
  origin: string;
  boost: Boost;
}
interface BoostView {
  sites: BoostSite[];
  writable: boolean;
}
export interface BoostApi {
  list(): Promise<BoostView | null>;
  save(origin: string, boost: Boost): Promise<boolean>;
  remove(origin: string): Promise<boolean>;
  onChange(listener: () => void): () => void;
}
