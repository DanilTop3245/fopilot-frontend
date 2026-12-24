import { useEffect, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout.js';
import { AuthCard, UserMenu, authClient } from './features/auth/index.js';
import { ArchivePage } from './pages/ArchivePage.js';
import { HomePage } from './pages/HomePage.js';
import { ProfilePage } from './pages/ProfilePage.js';
import { ScannerPage } from './pages/ScannerPage.js';
import { TransactionsPage } from './pages/TransactionsPage.js';

type AppRoute = '/' | '/transactions' | '/scanner' | '/archive' | '/profile';

const NAV_ITEMS: { path: AppRoute; label: string }[] = [
  { path: '/', label: 'Дашборд' },
  { path: '/transactions', label: 'Транзакції' },
  { path: '/scanner', label: 'Сканер' },
  { path: '/archive', label: 'Архів' },
  { path: '/profile', label: 'Профіль' },
];

function parseRoute(pathname: string): AppRoute {
  if (
    pathname === '/transactions' ||
    pathname === '/scanner' ||
    pathname === '/archive' ||
    pathname === '/profile'
  ) {
    return pathname;
  }
  return '/';
}

export function App() {
  const { data: session, isPending } = authClient.useSession();
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigate(nextRoute: AppRoute) {
    if (nextRoute === route) return;
    window.history.pushState({}, '', nextRoute);
    setRoute(nextRoute);
  }

  if (isPending) {
    return (
      <AppLayout>
        <p className="mt-12 text-center text-sm text-slate-500">Завантаження сесії...</p>
      </AppLayout>
    );
  }

  if (!session) {
    return (
      <AppLayout>
        <AuthCard />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <nav className="flex flex-wrap gap-1.5" aria-label="Основна навігація">
            {NAV_ITEMS.map((item) => {
              const active = route === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <UserMenu name={session.user.name} email={session.user.email} />
        </div>

        {route === '/' && <HomePage />}
        {route === '/transactions' && <TransactionsPage />}
        {route === '/scanner' && <ScannerPage />}
        {route === '/archive' && <ArchivePage />}
        {route === '/profile' && <ProfilePage />}
      </div>
    </AppLayout>
  );
}
