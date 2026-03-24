import { Outlet, useLocation, useNavigate } from 'react-router';
import { Home, BookOpen, MessageSquare, User } from 'lucide-react';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname === '/admin';
  const isMockTest = location.pathname === '/mock-test';

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: BookOpen, label: 'Dictionary', path: '/practice' },
    { icon: MessageSquare, label: 'AI Chat', path: '/voice-roleplay' },
    { icon: User, label: 'Profile', path: '/admin' },
  ];

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-[#F1F5F9]">
        <Outlet />
      </div>
    );
  }

  if (isMockTest) {
    return (
      <div className="min-h-screen bg-[#0F172A]">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center">
      <div className="w-full max-w-[430px] min-h-screen bg-white flex flex-col relative shadow-lg">
        <div className="flex-1 overflow-y-auto pb-20">
          <Outlet />
        </div>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-around py-2 px-4">
            {navItems.map(({ icon: Icon, label, path }) => {
              const isActive = location.pathname === path || (path === '/' && location.pathname === '/');
              return (
                <button
                  key={label}
                  onClick={() => navigate(path)}
                  className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-all ${
                    isActive
                      ? 'text-[#1D4ED8]'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-[#EEF2FF]' : ''}`}>
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span className={`text-[10px] font-medium ${isActive ? 'text-[#1D4ED8]' : 'text-gray-400'}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
