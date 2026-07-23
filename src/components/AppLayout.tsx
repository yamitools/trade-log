import { Outlet, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function AppLayout() {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-gray-800 p-4">
        <h1 className="text-xl font-bold mb-8">TradeLog</h1>
        <nav className="space-y-4">
          <Link to="/dashboard" className="block p-2 hover:bg-gray-900 rounded">Dashboard</Link>
          <Link to="/trades" className="block p-2 hover:bg-gray-900 rounded">Trades</Link>
          <Link to="/setups" className="block p-2 hover:bg-gray-900 rounded">Setups</Link>
          <Link to="/settings" className="block p-2 hover:bg-gray-900 rounded">Settings</Link>
        </nav>
      </aside>
      <main className="flex-1">
        <header className="border-b border-gray-800 p-4 flex justify-between">
          <span className="font-semibold">TradeLog</span>
          <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white">Log out</button>
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
