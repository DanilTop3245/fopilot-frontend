import { AppLayout } from './components/layout/AppLayout.js';
import { AuthCard, UserMenu, authClient } from './features/auth/index.js';
import { HomePage } from './pages/HomePage.js';

export function App() {
  const { data: session, isPending } = authClient.useSession();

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
        <UserMenu name={session.user.name} email={session.user.email} />
        <HomePage />
      </div>
    </AppLayout>
  );
}
