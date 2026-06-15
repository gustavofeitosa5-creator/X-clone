import { Home, Search, Bell, Mail, Bookmark, User, Feather, LogOut } from 'lucide-react';
import { useAuth, supabaseClient } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { icon: Home, label: 'Página Inicial', active: true },
    { icon: Search, label: 'Explorar' },
    { icon: Bell, label: 'Notificações' },
    { icon: Mail, label: 'Mensagens' },
    { icon: Bookmark, label: 'Itens salvos' },
    { icon: User, label: 'Perfil' }
  ];

  const handleLogout = async () => {
    await supabaseClient.auth.signOut();
  };

  return (
    <aside className="w-20 xl:w-64 h-screen sticky top-0 flex flex-col justify-between px-2 xl:px-4 border-r border-gray-800 py-4 bg-black">
      <div className="flex flex-col gap-2">
        <div className="p-3 text-white hover:bg-gray-900 rounded-full w-fit cursor-pointer transition">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 fill-current text-white"><g><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></g></svg>
        </div>
        <nav className="flex flex-col gap-1 mt-2">
          {menuItems.map((item, index) => {
            const isActive = item.label === 'Página Inicial' && location.pathname === '/';
            return (
              <Link
                key={index}
                to={item.label === 'Página Inicial' ? '/' : '#'}
                className="flex items-center gap-4 p-3 text-white hover:bg-gray-900 rounded-full cursor-pointer transition w-fit xl:w-full"
              >
                <item.icon className={`h-7 w-7 ${isActive ? 'text-white' : 'text-gray-300'}`} />
                <span className={`hidden xl:inline text-xl ${isActive ? 'font-bold' : 'font-normal'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
        <button className="bg-[#1d9bf0] hover:bg-[#1a8cd8] font-bold text-white p-4 rounded-full mt-4 flex items-center justify-center transition shadow-md w-full">
          <Feather className="h-6 w-6 xl:hidden" />
          <span className="hidden xl:inline text-xl text-white">Postar</span>
        </button>
      </div>
      
      <div 
        onClick={handleLogout}
        className="flex items-center justify-between p-3 hover:bg-gray-900 rounded-full cursor-pointer transition mt-auto mb-2 group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <img 
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id || 'guest'}`} 
            className="h-10 w-10 rounded-full bg-gray-800 flex-shrink-0 border border-gray-700" 
            alt="Profile"
          />
          <div className="hidden xl:flex flex-col min-w-0">
            <span className="text-white font-bold text-sm truncate">{user ? 'Sair' : 'Visitante'}</span>
            <span className="text-gray-500 text-sm truncate">{user?.email || '@não_logado'}</span>
          </div>
        </div>
        {user && <LogOut className="hidden xl:block h-4 w-4 text-gray-500 group-hover:text-red-500 transition" />}
      </div>
    </aside>
  );
}
