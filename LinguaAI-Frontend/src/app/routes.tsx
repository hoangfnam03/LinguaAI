import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Practice } from './pages/Practice';
import { MockTest } from './pages/MockTest';
import { VoiceRoleplay } from './pages/VoiceRoleplay';
import { AdminDashboard } from './pages/AdminDashboard';
import { PracticeHub } from './pages/PracticeHub';
import { KanjiVocabDashboard } from './pages/KanjiVocabDashboard';
import { GrammarPractice } from './pages/GrammarPractice';
import { ReadingPractice } from './pages/ReadingPractice';
import { ProctoredExam } from './pages/ProctoredExam';
import { ListeningPractice } from './pages/ListeningPractice';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { VerifyPage } from './pages/VerifyPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'practice', Component: Practice },
      { path: 'mock-test', Component: MockTest },
    ],
  },
  { path: '/landing', Component: LandingPage },
  { path: '/auth', Component: AuthPage },
  { path: '/verify', Component: VerifyPage },
  { path: '/admin', Component: AdminDashboard },
  { path: '/voice-roleplay', Component: VoiceRoleplay },
  { path: '/practice-hub', Component: PracticeHub },
  { path: '/kanji-vocab', Component: KanjiVocabDashboard },
  { path: '/grammar', Component: GrammarPractice },
  { path: '/reading', Component: ReadingPractice },
  { path: '/proctored-exam', Component: ProctoredExam },
  { path: '/listening', Component: ListeningPractice },
]);