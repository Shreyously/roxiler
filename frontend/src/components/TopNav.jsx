import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 flex flex-col items-start gap-3 border-b border-white/20 bg-gradient-to-r from-brand to-sky-700 px-6 py-3 text-white backdrop-blur md:flex-row md:items-center md:justify-between">
      <div className="font-extrabold tracking-wide">
        Store Rating Platform
        <span className="mt-0.5 block text-xs font-medium text-blue-100">{user?.role?.replace('_', ' ') || 'Guest'}</span>
      </div>

      <nav className="flex flex-wrap items-center gap-2">
        {user?.role === 'SYSTEM_ADMIN' && <Link className="rounded-full border border-transparent px-3 py-1.5 text-sm hover:border-white/60 hover:bg-white/10" to="/admin">Admin</Link>}
        {user?.role === 'NORMAL_USER' && <Link className="rounded-full border border-transparent px-3 py-1.5 text-sm hover:border-white/60 hover:bg-white/10" to="/stores">Stores</Link>}
        {user?.role === 'STORE_OWNER' && <Link className="rounded-full border border-transparent px-3 py-1.5 text-sm hover:border-white/60 hover:bg-white/10" to="/owner">Owner</Link>}
        {user && <Link className="rounded-full border border-transparent px-3 py-1.5 text-sm hover:border-white/60 hover:bg-white/10" to="/profile">Profile</Link>}
      </nav>

      {user ? (
        <button className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-brand shadow-sm transition hover:bg-blue-50" onClick={onLogout}>
          Logout
        </button>
      ) : null}
    </header>
  );
}
