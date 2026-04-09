// ─── Note ────────────────────────────────────────────────────────────────────
export interface Note {
  id: string;
  title: string;
  description?: string;  // Short subtitle shown on the card
  content: string;       // HTML content from rich editor
  contentPlain: string;  // Plain text stripped for preview & search
  createdAt: number;
  updatedAt: number;
  isPinned: boolean;
  isLocked: boolean;
  isDeleted: boolean;
  deletedAt?: number;
  color?: NoteColor;
  wordCount: number;
  charCount: number;
}

export type NoteColor =
  | 'default'
  | 'purple'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'red'
  | 'pink';

export type SortOrder =
  | 'updatedAt'
  | 'createdAt'
  | 'alphabetical'
  | 'pinned';

// ─── Settings ────────────────────────────────────────────────────────────────
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  sortOrder: SortOrder;
  soundEnabled: boolean;
  tooltipsEnabled: boolean;
  hasCompletedOnboarding: boolean;
  hasAcceptedTerms: boolean;
  autoSave: boolean;
  showWordCount: boolean;
}

// ─── Auth / PIN ───────────────────────────────────────────────────────────────
export interface PinState {
  isSet: boolean;
  biometricsAvailable: boolean;
  biometricsEnabled: boolean;
}

// ─── Navigation ──────────────────────────────────────────────────────────────
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Terms: {fromSettings?: boolean};
  Main: undefined;
  Editor: {noteId?: string; isNew?: boolean};
  NoteAuth: {noteId: string};
  PinSetup: {isChange?: boolean};
  Settings: undefined;
  Credits: undefined;
  Trash: undefined;
};

export type MainTabParamList = {
  Home: undefined;
};

// ─── Theme ────────────────────────────────────────────────────────────────────
export interface ColorScheme {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  accentLight: string;
  background: string;
  surface: string;
  card: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
  textDisabled: string;
  textOnPrimary: string;
  icon: string;
  divider: string;
  success: string;
  warning: string;
  error: string;
  pinnedBadge: string;
  lockedBadge: string;
  toolbar: string;
  toolbarText: string;
  inputBackground: string;
  placeholder: string;
  searchBackground: string;
  noteColors: Record<NoteColor, string>;
  shadow: string;
  overlay: string;
}

export interface ThemeContextType {
  isDark: boolean;
  colors: ColorScheme;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}
