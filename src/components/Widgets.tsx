import { Search } from 'lucide-react';

export function Widgets() {
  const trends = [
    { category: 'Tecnologia · Assunto do Momento', title: 'TypeScript 5.5', posts: '45.2K posts' },
    { category: 'Negócios · Assunto do Momento', title: 'Fastify Performance', posts: '12.8K posts' },
    { category: 'Desenvolvimento · Assunto do Momento', title: 'Node20', posts: '89.1K posts' }
  ];

  return (
    <aside className="hidden lg:flex flex-col w-80 xl:w-96 h-screen sticky top-0 p-4 gap-4 overflow-y-auto bg-black border-l border-gray-800">
      <div className="flex items-center gap-3 bg-[#202327] px-4 py-3 rounded-full text-gray-400 focus-within:text-[#1d9bf0] border border-transparent focus-within:border-[#1d9bf0] focus-within:bg-black transition">
        <Search className="h-5 w-5" />
        <input
          type="text"
          placeholder="Buscar"
          className="bg-transparent border-none outline-none text-white placeholder-gray-500 w-full text-sm"
        />
      </div>

      <div className="bg-[#15181c] rounded-2xl p-4 flex flex-col gap-4">
        <h2 className="text-xl font-black text-white">O que está acontecendo</h2>
        <div className="flex flex-col gap-4">
          {trends.map((trend, i) => (
            <div key={i} className="flex flex-col cursor-pointer group">
              <span className="text-xs text-gray-500">{trend.category}</span>
              <span className="text-white font-bold group-hover:underline text-sm mt-0.5">{trend.title}</span>
              <span className="text-xs text-gray-500 mt-1">{trend.posts}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#15181c] rounded-2xl p-4 flex flex-col gap-4">
        <h2 className="text-xl font-black text-white">Quem seguir</h2>
        <div className="flex flex-col gap-4">
          {[
            { name: 'Vite', handle: '@vite_js', seed: 'vite' },
            { name: 'Tailwind CSS', handle: '@tailwindcss', seed: 'tailwind' },
            { name: 'Supabase', handle: '@supabase', seed: 'supabase' }
          ].map((user, i) => (
            <div key={i} className="flex items-center justify-between group cursor-pointer">
              <div className="flex items-center gap-3">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.seed}`} 
                  className="h-10 w-10 rounded-full bg-gray-800" 
                  alt={user.name}
                />
                <div className="flex flex-col">
                  <span className="text-white font-bold text-sm hover:underline">{user.name}</span>
                  <span className="text-gray-500 text-sm">{user.handle}</span>
                </div>
              </div>
              <button className="bg-white text-black font-bold px-4 py-1.5 rounded-full text-sm hover:bg-gray-200 transition">
                Seguir
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
