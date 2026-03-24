import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.tsx';

import Dashboard from '../pages/Dashboard';
import Login from '../pages/Auth/Login.tsx';
import VocabularyPractice from '../pages/Practice/VocabularyPractice.tsx';
import GrammarPractice from '../pages/Practice/GrammarPractice.tsx';
import ReadingListening from '../pages/Practice/ReadingListening.tsx';
import AISpeakingPractice from '../pages/Practice/AISpeakingPractice.tsx';
import AdminSettings from '../pages/Settings/AdminSettings.tsx';
import ExamDashboard from '../pages/Exam/ExamDashboard.tsx';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: '/study-hub',
        element: <Dashboard />,
      },
      {
        path: '/vocabulary',
        element: <VocabularyPractice />,
      },
      {
        path: '/grammar',
        element: <GrammarPractice />,
      },
      {
        path: '/reading-listening',
        element: <ReadingListening />,
      },
      {
        path: '/ai-tutor',
        element: <AISpeakingPractice />,
      },
      {
        path: '/settings',
        element: <AdminSettings />,
      },
      {
        path: 'practice',
        children: [
          { path: 'vocabulary', element: <VocabularyPractice /> },
          { path: 'grammar', element: <GrammarPractice /> },
        ],
      },
      {
        path: 'exam',
        element: <ExamDashboard />,
      },
    ],
  },
]);