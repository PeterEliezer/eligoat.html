import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import { Bars3Icon, BellIcon, ChatBubbleLeftEllipsisIcon, HomeIcon, MagnifyingGlassIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

function NavBar() {
  const { profile, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-white/80 dark:bg-stone-950/80 border-b border-stone-200 dark:border-stone-800">
      <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="md:hidden" onClick={() => setOpen((v) => !v)}>
            <Bars3Icon className="h-6 w-6" />
          </button>
          <Link to="/" className="font-bold text-lg">
            <span className="text-amber-600">INES</span> Connect
          </Link>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <Link className="hover:text-amber-600" to="/"><HomeIcon className="inline h-5 w-5 mr-1"/>Feed</Link>
          <Link className="hover:text-amber-600" to="/explore"><MagnifyingGlassIcon className="inline h-5 w-5 mr-1"/>Explore</Link>
          <Link className="hover:text-amber-600" to="/chat"><ChatBubbleLeftEllipsisIcon className="inline h-5 w-5 mr-1"/>Chat</Link>
          <Link className="hover:text-amber-600" to="/events">Events</Link>
          <Link className="hover:text-amber-600" to="/groups">Groups</Link>
          <Link className="hover:text-amber-600" to="/profile"><UserCircleIcon className="inline h-5 w-5 mr-1"/>Profile</Link>
          <Link className="hover:text-amber-600" to="/notifications"><BellIcon className="inline h-5 w-5 mr-1"/>Alerts</Link>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {profile && (
            <button className="text-sm text-stone-600 dark:text-stone-300 hover:text-amber-600" onClick={logout}>Logout</button>
          )}
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950">
          <div className="px-4 py-2 grid gap-2">
            <Link onClick={() => setOpen(false)} to="/">Feed</Link>
            <Link onClick={() => setOpen(false)} to="/explore">Explore</Link>
            <Link onClick={() => setOpen(false)} to="/chat">Chat</Link>
            <Link onClick={() => setOpen(false)} to="/events">Events</Link>
            <Link onClick={() => setOpen(false)} to="/groups">Groups</Link>
            <Link onClick={() => setOpen(false)} to="/profile">Profile</Link>
            <Link onClick={() => setOpen(false)} to="/notifications">Alerts</Link>
          </div>
        </div>
      )}
    </header>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  return (
    <button
      aria-label="Toggle theme"
      className="text-stone-700 dark:text-stone-200 hover:text-amber-600"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('theme', next ? 'dark' : 'light');
      }}
    >
      {dark ? '🌙' : '🌞'}
    </button>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  const { user, initializing } = useAuthStore();
  const location = useLocation();
  if (initializing) return <div className="p-8 text-center">Loading…</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function Shell() {
  return (
    <div className="min-h-dvh flex flex-col">
      <NavBar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-stone-200 dark:border-stone-800 text-sm text-stone-500 py-4 text-center">
        Built for INES‑Ruhengeri • Rwanda 🇷🇼
      </footer>
    </div>
  );
}

// Pages
import Login from './pages/Login';
import Feed from './pages/Feed';
import Explore from './pages/Explore';
import Chat from './pages/Chat';
import Conversation from './pages/Conversation';
import Events from './pages/Events';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Groups from './pages/Groups';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Protected>
            <Shell />
          </Protected>
        }
      >
        <Route index element={<Feed />} />
        <Route path="explore" element={<Explore />} />
        <Route path="chat" element={<Chat />} />
        <Route path="chat/:id" element={<Conversation />} />
        <Route path="events" element={<Events />} />
        <Route path="groups" element={<Groups />} />
        <Route path="profile" element={<Profile />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
