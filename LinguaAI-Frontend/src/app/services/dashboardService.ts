import { apiRequest } from '../../services/apiClient';

export interface DashboardLanguageOption {
  flag: string;
  label: string;
  color: string;
}

export interface DashboardMenuItem {
  id: string;
  iconKey: 'book-open' | 'shield' | 'mic' | 'play';
  title: string;
  subtitle: string;
  color: string;
  bg: string;
  path: string;
  xp: string;
}

export interface DashboardRecentLesson {
  emoji: string;
  title: string;
  subtitle: string;
  progress: number;
  time: string;
}

export interface DashboardHomeContent {
  dailyProgress: number;
  streakDays: number;
  xpToday: number;
  xpGoal: number;
  languages: DashboardLanguageOption[];
  menuItems: DashboardMenuItem[];
  recentLessons: DashboardRecentLesson[];
}

const FALLBACK_HOME_CONTENT: DashboardHomeContent = {
  dailyProgress: 68,
  streakDays: 12,
  xpToday: 68,
  xpGoal: 100,
  languages: [
    { flag: '🇯🇵', label: 'JLPT N3', color: '#DC2626' },
    { flag: '🇨🇳', label: 'HSK 4', color: '#1D4ED8' },
  ],
  menuItems: [
    {
      id: 'practice',
      iconKey: 'book-open',
      title: 'Practice Skills',
      subtitle: 'Vocab & Kanji',
      color: '#1D4ED8',
      bg: '#EEF2FF',
      path: '/practice-hub',
      xp: '+15 XP',
    },
    {
      id: 'mock-test',
      iconKey: 'shield',
      title: 'Mock Test',
      subtitle: 'AI Proctored',
      color: '#7C3AED',
      bg: '#F3F0FF',
      path: '/mock-test',
      xp: '+50 XP',
    },
    {
      id: 'voice-roleplay',
      iconKey: 'mic',
      title: 'AI Voice',
      subtitle: 'Roleplay',
      color: '#DC2626',
      bg: '#FFF1F0',
      path: '/voice-roleplay',
      xp: '+30 XP',
    },
    {
      id: 'video',
      iconKey: 'play',
      title: 'Video',
      subtitle: 'Shadowing',
      color: '#059669',
      bg: '#ECFDF5',
      path: '/practice',
      xp: '+20 XP',
    },
  ],
  recentLessons: [
    {
      emoji: '🈶',
      title: 'Kanji Day 5',
      subtitle: 'JLPT N3 Vocabulary',
      progress: 65,
      time: '12 min left',
    },
    {
      emoji: '📖',
      title: 'Reading Practice',
      subtitle: 'Short Passages',
      progress: 30,
      time: '25 min left',
    },
  ],
};

export async function getDashboardHomeContent(): Promise<DashboardHomeContent> {
  try {
    return await apiRequest<DashboardHomeContent>('/app/dashboard-home');
  } catch (error) {
    console.warn('Using fallback dashboard home content:', error);
    return FALLBACK_HOME_CONTENT;
  }
}
