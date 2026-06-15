import { Sidebar } from './Sidebar';
import { Widgets } from './Widgets';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-black min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-white">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-12 w-12 fill-current text-white"><g><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></g></svg>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="bg-black min-h-screen">
      <div className="max-w-7xl mx-auto flex justify-center px-2 sm:px-4">
        <Sidebar />
        <main className="w-full max-w-2xl border-r border-gray-800">
          <Outlet />
        </main>
        <Widgets />
      </div>
    </div>
  );
}
