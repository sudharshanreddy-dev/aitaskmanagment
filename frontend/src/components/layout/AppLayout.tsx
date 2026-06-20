import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      <Sidebar />
      <main className="lg:ml-[280px]">
        <div className="mx-auto max-w-6xl px-4 py-6 pt-16 sm:px-6 lg:px-8 lg:pt-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
