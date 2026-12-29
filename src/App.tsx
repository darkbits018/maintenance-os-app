import { useEffect, useState } from 'react';
import { AppProvider, useAppStore } from '@/store/useAppStore';
import { TopNav } from '@/components/layout/TopNav';
import { TodayView } from '@/components/today/TodayView';
import { HabitsView } from '@/views/HabitsView';
import { SavingsView } from '@/views/SavingsView';
import { MealsView } from '@/views/MealsView';
import { ResolutionsView } from '@/views/ResolutionsView';
import { WeeklyReviewView } from '@/views/WeeklyReviewView';
import { SettingsView } from '@/views/SettingsView';
import { AiCoachView } from '@/views/AiCoachView';
import { AuthView } from '@/views/AuthView';
import { QuickHudModal } from '@/components/ui/QuickHudModal';

function AppShell() {
  const { isAuthenticated, activeTab } = useAppStore();
  const [hudOpen, setHudOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setHudOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!isAuthenticated) {
    return <AuthView />;
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden w-full px-5 lg:px-8 py-4 lg:py-5 flex flex-col gap-4">
      <TopNav onOpenHud={() => setHudOpen(true)} />
      <main className="flex-1 min-h-0 lg:overflow-hidden">
        {activeTab === 'today' && <TodayView />}
        {activeTab === 'habits' && <HabitsView />}
        {activeTab === 'savings' && <SavingsView />}
        {activeTab === 'meals' && <MealsView />}
        {activeTab === 'resolutions' && <ResolutionsView />}
        {activeTab === 'review' && <WeeklyReviewView />}
        {activeTab === 'ai' && <AiCoachView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>
      <QuickHudModal open={hudOpen} onClose={() => setHudOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
