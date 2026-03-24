import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, BookOpen, MessageSquare, Settings } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Language } from '../../types/learning';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

export default function MainLayout() {
  const location = useLocation();
  const { language, setLanguage } = useLanguage();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/study-hub', icon: BookOpen, label: 'Study Hub' },
    { path: '/ai-tutor', icon: MessageSquare, label: 'AI Tutor' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-xl font-semibold text-gray-900">Exam Focus</h1>
          <p className="text-sm text-gray-500 mt-1">Language Learning</p>
        </div>

        <div className="p-4 border-b border-gray-200">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">
            Current Language
          </label>
          <Select value={language} onValueChange={(value) => setLanguage(value as Language)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chinese">Chinese (HSK 1)</SelectItem>
              <SelectItem value="japanese">Japanese (JLPT N3/N2)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}