import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabaseClient } from '../context/AuthContext';

interface Trend {
  category: string;
  title: string;
  posts: string;
}

interface SuggestedUser {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

export function Widgets() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWidgetsData() {
      try {
        // Buscar posts recentes para identificar possíveis trends (hashtags/palavras)
        const { data: postsData } = await supabaseClient
          .from('posts')
          .select('content')
          .order('created_at', { ascending: false })
          .limit(50);

        // Extrair possíveis trends do conteúdo dos posts (simples abordagem)
        const extractedTrends: Trend[] = [];
        if (postsData && postsData.length > 0) {
          const wordCount: Record<string, number> = {};
          postsData.forEach(post => {
            const words = post.content.match(/#\w+/g);
            if (words) {
              words.forEach(word => {
                wordCount[word] = (wordCount[word] || 0) + 1;
              });
            }
          });
          
          // Pegar as top 3 palavras mais mencionadas
          const sortedTrends = Object.entries(wordCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([title, count]) => ({
              category: 'Assunto do Momento',
              title,
              posts: `${count} posts`
            }));
          
          setTrends(sortedTrends);
        }

        // Buscar usuários sugeridos (perfis aleatórios)
        const { data: usersData } = await supabaseClient
          .from('profiles')
          .select('id, username, display_name, avatar_url')
          .limit(3);

        if (usersData) {
          setSuggestedUsers(usersData);
        }
      } catch (error) {
        console.error('Error fetching widgets data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchWidgetsData();
  }, []);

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
        {loading ? (
          <div className="flex flex-col gap-4 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex flex-col gap-1">
                <div className="h-3 bg-gray-800 rounded w-1/3" />
                <div className="h-4 bg-gray-800 rounded w-2/3" />
                <div className="h-3 bg-gray-800 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : trends.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhuma tendência por enquanto</p>
        ) : (
          <div className="flex flex-col gap-4">
            {trends.map((trend, i) => (
              <div key={i} className="flex flex-col cursor-pointer group">
                <span className="text-xs text-gray-500">{trend.category}</span>
                <span className="text-white font-bold group-hover:underline text-sm mt-0.5">{trend.title}</span>
                <span className="text-xs text-gray-500 mt-1">{trend.posts}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#15181c] rounded-2xl p-4 flex flex-col gap-4">
        <h2 className="text-xl font-black text-white">Quem seguir</h2>
        {loading ? (
          <div className="flex flex-col gap-4 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gray-800 rounded-full" />
                <div className="flex flex-col gap-1">
                  <div className="h-4 bg-gray-800 rounded w-24" />
                  <div className="h-3 bg-gray-800 rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : suggestedUsers.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhum usuário sugerido por enquanto</p>
        ) : (
          <div className="flex flex-col gap-4">
            {suggestedUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between group cursor-pointer">
                <div className="flex items-center gap-3">
                  <img 
                    src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} 
                    className="h-10 w-10 rounded-full bg-gray-800" 
                    alt={user.display_name}
                  />
                  <div className="flex flex-col">
                    <span className="text-white font-bold text-sm hover:underline">{user.display_name}</span>
                    <span className="text-gray-500 text-sm">@{user.username}</span>
                  </div>
                </div>
                <button className="bg-white text-black font-bold px-4 py-1.5 rounded-full text-sm hover:bg-gray-200 transition">
                  Seguir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
