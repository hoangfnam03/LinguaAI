import { useCallback, useEffect, useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { ChevronLeft, Database, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Language } from '../../types/learning';
import {
  loadSyncSettings,
  syncLearningContent,
} from '../../services/settingsStorageService';

export default function AdminSettings() {
  const navigate = useNavigate();
  const [csvUrl, setCsvUrl] = useState('');
  const [targetLanguage, setTargetLanguage] = useState<Language>('chinese');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setIsLoadingSettings(true);

    try {
      const settings = await loadSyncSettings();
      if (settings) {
        setCsvUrl(settings.csvUrl);
        setTargetLanguage(settings.targetLanguage);
        setLastSynced(new Date(settings.lastSynced));
      }
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : 'Failed to load sync settings.');
    } finally {
      setIsLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSync = async () => {
    if (!csvUrl.trim()) return;

    setIsSyncing(true);
    setSyncSuccess(false);
    setSyncError(null);

    try {
      const syncData = await syncLearningContent(csvUrl, targetLanguage);
      setLastSynced(new Date(syncData.lastSynced));
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : 'Sync failed.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">Admin Settings</h1>
        <p className="text-gray-600">Manage lesson data synchronization</p>
      </div>

      <Card className="p-8">
        <div className="flex items-center gap-3 mb-6">
          <Database className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Data Synchronization</h2>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="csv-url">Google Sheets CSV Public URL</Label>
            <Input
              id="csv-url"
              type="url"
              placeholder="https://docs.google.com/spreadsheets/d/.../export?format=csv"
              value={csvUrl}
              onChange={(e) => setCsvUrl(e.target.value)}
              className="text-sm"
            />
            <p className="text-xs text-gray-500">
              Make sure your Google Sheet is published and the CSV export URL is public
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="target-language">Target Language</Label>
            <Select value={targetLanguage} onValueChange={(value) => setTargetLanguage(value as Language)}>
              <SelectTrigger id="target-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="chinese">Chinese (HSK 1)</SelectItem>
                <SelectItem value="japanese">Japanese (JLPT N3/N2)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => void handleSync()}
            disabled={isLoadingSettings || isSyncing || !csvUrl.trim()}
            className="w-full"
            size="lg"
          >
            {isLoadingSettings ? 'Loading...' : isSyncing ? 'Syncing...' : 'Sync & Update Database'}
          </Button>

          {syncError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">{syncError}</p>
            </div>
          )}

          {syncSuccess && (
            <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-800 font-medium">
                Data synced successfully! Your lesson content has been updated.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Last synced:</span>{' '}
              {lastSynced
                ? lastSynced.toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'Never'}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Data is stored permanently after the first sync. Only sync again when your Google
              Sheet has been updated with new lesson content.
            </p>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">How it works:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>1. Create a Google Sheet with your lesson data</li>
              <li>2. Publish the sheet and get the CSV export URL</li>
              <li>3. Paste the URL above and select your target language</li>
              <li>4. Click "Sync & Update Database" to import the data</li>
              <li>5. Your data will be stored permanently in the application</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
