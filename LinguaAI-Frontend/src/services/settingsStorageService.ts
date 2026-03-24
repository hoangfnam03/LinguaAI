import type { Language } from '../types/learning';
import type { SyncSettings } from '../types/settings';
import { apiRequest } from './apiClient';

const SETTINGS_STORAGE_KEY = 'languageLearningSync';

function loadSyncSettingsFromLocalStorage(): SyncSettings | null {
  const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as SyncSettings;
    if (!parsed.csvUrl || !parsed.targetLanguage || !parsed.lastSynced) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveSyncSettingsToLocalStorage(csvUrl: string, targetLanguage: Language): SyncSettings {
  const syncData: SyncSettings = {
    csvUrl,
    targetLanguage,
    lastSynced: new Date().toISOString(),
  };

  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(syncData));
  return syncData;
}

export async function loadSyncSettings(): Promise<SyncSettings | null> {
  try {
    return await apiRequest<SyncSettings | null>('/admin/sync-settings');
  } catch (error) {
    console.warn('Falling back to local sync settings:', error);
    return loadSyncSettingsFromLocalStorage();
  }
}

export async function saveSyncSettings(
  csvUrl: string,
  targetLanguage: Language,
): Promise<SyncSettings> {
  try {
    return await apiRequest<SyncSettings>('/admin/sync-settings', {
      method: 'POST',
      body: JSON.stringify({ csvUrl, targetLanguage }),
    });
  } catch (error) {
    console.warn('Saving sync settings to local storage fallback:', error);
    return saveSyncSettingsToLocalStorage(csvUrl, targetLanguage);
  }
}

export async function syncLearningContent(
  csvUrl: string,
  targetLanguage: Language,
): Promise<SyncSettings> {
  try {
    return await apiRequest<SyncSettings>('/admin/sync', {
      method: 'POST',
      body: JSON.stringify({ csvUrl, targetLanguage }),
    });
  } catch (error) {
    console.warn('Sync endpoint unavailable, using local settings fallback:', error);
    return saveSyncSettingsToLocalStorage(csvUrl, targetLanguage);
  }
}
