import React, { useState } from 'react';
import { useFeed } from '../hooks/useFeed';
import { MessageCircle, Repeat2, Heart, Bookmark, Share } from 'lucide-react';
import { useAuth, supabaseClient } from '../context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';

export function Feed() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useFeed();
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async () => {
    if (!user || !content.trim()) return;
    
    setIsPosting(true);
    try {
      const { error } = await supabaseClient.from('posts').insert({
        content: content.trim(),
        profile_id: user.id
      });
      
      if (error) throw error;
      
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['global-feed'] });
    } catch (err: any) {
      console.error('Error creating real post:', err);
      alert(err.message || 'Error posting. Make sure your database setup matches the profiles/posts schema.');
    } finally {
      setIsPosting(false);
    }
  };

  if (status === 'pending') {
    return (
      <div className="flex flex-col divide-y divide-gray-800 w-full animate-pulse bg-black">
        {[1, 2, 3].map((n) => (
          <div key={n} className="p-4 flex gap-3">
            <div className="h-10 w-10 bg-gray-800 rounded-full flex-shrink-0" />
            <div className="flex flex-col gap-2 w-full">
              <div className="h-4 bg-gray-800 rounded w-1/4" />
              <div className="h-4 bg-gray-800 rounded w-full" />
              <div className="h-4 bg-gray-800 rounded w-5/6" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="p-4 text-center text-red-500 font-semibold bg-black h-screen">
        Falha crítica ao carregar o feed do ecossistema.
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-gray-800 min-h-screen bg-black">
      <div className="sticky top-0 bg-black/80 backdrop-blur-md border-b border-gray-800 z-10 p-4">
        <h1 className="text-xl font-bold text-white">Página Inicial</h1>
      </div>

      <div className="p-4 flex gap-3 border-b border-gray-800">
        <img 
          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id || 'guest'}`} 
          className="h-10 w-10 rounded-full bg-gray-800 flex-shrink-0" 
          alt="My Profile"
        />
        <div className="flex flex-col w-full gap-3">
          <textarea
            placeholder={user ? "O que está acontecendo?!" : "Faça login para postar"}
            disabled={!user || isPosting}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-transparent text-xl text-white outline-none border-none resize-none placeholder-gray-500 h-12 focus:h-24 transition-all duration-200"
          />
          <div className="flex justify-between items-center pt-2 border-t border-gray-900">
            <div className="flex gap-2 text-[#1d9bf0]">
               <div className="p-2 hover:bg-[#1d9bf0]/10 rounded-full cursor-pointer"><Share className="h-5 w-5" /></div>
            </div>
            <button 
              onClick={handlePost}
              disabled={!user || isPosting || !content.trim()}
              className="bg-[#1d9bf0] text-white font-bold px-5 py-2 rounded-full text-sm hover:bg-[#1a8cd8] transition disabled:opacity-50"
            >
              {isPosting ? 'Postando...' : 'Postar'}
            </button>
          </div>
        </div>
      </div>

      {data?.pages.map((page: any, pageIdx: number) => (
        <React.Fragment key={pageIdx}>
          {page.items.length === 0 && pageIdx === 0 && (
            <div className="p-10 text-center">
              <h2 className="text-2xl font-bold text-white">Seja o primeiro a postar!</h2>
              <p className="text-gray-500 mt-2">Ainda não há posts reais neste feed.</p>
            </div>
          )}
          {page.items.map((post: any) => (
            <article key={post.id} className="p-4 flex gap-3 hover:bg-white/[0.02] transition cursor-pointer">
              <div className="h-10 w-10 rounded-full bg-gray-600 flex-shrink-0 overflow-hidden">
                {post.profiles?.avatar_url ? (
                  <img src={post.profiles.avatar_url} alt={post.profiles.username} />
                ) : (
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.profiles?.username || post.id}`} alt="avatar" />
                )}
              </div>
              <div className="flex flex-col w-full min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-white hover:underline text-sm">{post.profiles?.display_name || 'Usuário'}</span>
                  <span className="text-gray-500 text-sm">@{post.profiles?.username || 'anon'}</span>
                  <span className="text-gray-500 text-sm">·</span>
                  <span className="text-gray-500 text-sm hover:underline">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-white text-[15px] leading-normal whitespace-pre-wrap mt-1 break-words">
                  {post.content}
                </p>
                <div className="flex justify-between text-gray-500 max-w-md mt-3 pr-4">
                  <button className="flex items-center gap-2 hover:text-[#1d9bf0] transition group text-xs">
                    <div className="p-2 group-hover:bg-[#1d9bf0]/10 rounded-full"><MessageCircle className="h-4 w-4" /></div>
                    <span>{post.comments_count}</span>
                  </button>
                  <button className="flex items-center gap-2 hover:text-green-500 transition group text-xs">
                    <div className="p-2 group-hover:bg-green-500/10 rounded-full"><Repeat2 className="h-4 w-4" /></div>
                    <span>{post.reposts_count}</span>
                  </button>
                  <button className="flex items-center gap-2 hover:text-pink-600 transition group text-xs">
                    <div className="p-2 group-hover:bg-pink-600/10 rounded-full"><Heart className="h-4 w-4" /></div>
                    <span>{post.likes_count}</span>
                  </button>
                  <button className="flex items-center gap-2 hover:text-[#1d9bf0] transition group text-xs">
                    <div className="p-2 group-hover:bg-[#1d9bf0]/10 rounded-full"><Bookmark className="h-4 w-4" /></div>
                    <span>0</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </React.Fragment>
      ))}

      {hasNextPage && (
        <div className="p-4 flex justify-center w-full">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="text-[#1d9bf0] font-semibold text-sm hover:underline disabled:opacity-50"
          >
            {isFetchingNextPage ? 'Carregando mais posts...' : 'Carregar mais posts'}
          </button>
        </div>
      )}
    </div>
  );
}
