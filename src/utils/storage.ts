import { TopicId } from '../engine/knowledge/topics';
import { HiddenStemMode, JuMethod, PanStyle, DunType } from '../engine/qimen/constants';

export interface SavedNienMenhInput {
  id: string;
  label: string;
  birthYear: number;
}

export interface SavedChartRecord {
  id: string;
  createdAt: string;
  title: string;
  question: string;
  topic: TopicId;
  verificationNote: string;
  nienMenhList: SavedNienMenhInput[];
  chartInput: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
    useTrueSolarTime: boolean;
    locationId: string;
    longitude: number;
    rollDayAt23: boolean;
    juMethod: JuMethod;
    panStyle: PanStyle;
    hiddenStemMode: HiddenStemMode;
    overrideDun: DunType | null;
    overrideJu: number | null;
  };
}

const HISTORY_KEY = 'kymon_am_ban_history_v1';
const THEME_KEY = 'kymon_am_ban_theme_v1';

export function loadHistory(): SavedChartRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: SavedChartRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    // ignore quota errors
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}
