import type { Language } from './learning';

export interface SyncSettings {
  csvUrl: string;
  targetLanguage: Language;
  lastSynced: string;
}
