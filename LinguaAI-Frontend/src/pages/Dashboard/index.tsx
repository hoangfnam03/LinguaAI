import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { BookOpen, FileText, Headphones, Mic, Languages } from 'lucide-react';
import { Progress } from '../../components/ui/progress';
import {
  getDashboardContent,
} from '../../services/learningContentService';
import type { SkillIconKey } from '../../types/learning';
import { Button } from '../../components/ui/button';

const skillIcons: Record<SkillIconKey, typeof Languages> = {
  languages: Languages,
  grammar: FileText,
  reading: BookOpen,
  listening: Headphones,
  speaking: Mic,
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { getLanguageLabel, language } = useLanguage();
  const [skills, setSkills] = useState<Array<{
    id: string;
    title: string;
    description: string;
    progress: number;
    path: string;
    color: string;
    iconKey: SkillIconKey;
  }>>([]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const content = await getDashboardContent(language);
      setSkills(content.skills);
      setOverallProgress(content.overallProgress);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load dashboard content.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-8">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-6xl mx-auto p-8 space-y-4">
        <p className="text-red-600">{loadError}</p>
        <Button onClick={() => void loadDashboard()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
          {getLanguageLabel()} - Exam Skills Dashboard
        </h1>
        <p className="text-gray-600">
          Track your progress and practice exam-focused skills
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900">Overall Progress</h2>
          <span className="text-2xl font-semibold text-blue-600">{overallProgress}%</span>
        </div>
        <Progress value={overallProgress} className="h-3" />
        <p className="text-sm text-gray-500 mt-2">Keep up the great work!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {skills.map((skill) => {
          const Icon = skillIcons[skill.iconKey];
          return (
            <button
              key={skill.id}
              onClick={() => navigate(skill.path)}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-left hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className={`${skill.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{skill.title}</h3>
                  <p className="text-sm text-gray-600">{skill.description}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-medium text-gray-900">{skill.progress}%</span>
                </div>
                <Progress value={skill.progress} className="h-2" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
