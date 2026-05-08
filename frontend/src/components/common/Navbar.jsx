import { useAuth } from '../../hooks/useAuth';
import { useGoogleLogin } from '@react-oauth/google';
import { LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-yellow-500 text-white shadow-md h-14 flex items-center px-6 justify-between">
      <span className="font-bold text-lg tracking-wide">EquipTrack</span>
      <div className="flex items-center gap-3">
        {user?.profilePicture && (
          <img src={user.profilePicture} alt={user.name}
            className="w-8 h-8 rounded-full border-2 border-white" />
        )}
        <span className="text-sm font-medium">{user?.name}</span>
        <span className="text-xs bg-white text-yellow-700 px-2 py-0.5 rounded-full font-semibold">
          {user?.role}
        </span>
        <button onClick={logout}
          className="p-1 hover:bg-yellow-600 rounded" title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
