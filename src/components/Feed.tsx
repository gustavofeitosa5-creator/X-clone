import React, { useState, useRef } from 'react';
import { useFeed } from '../hooks/useFeed';
import { MessageCircle, Repeat2, Heart, Bookmark, Share, Image as ImageIcon, X } from 'lucide-react';
import { useAuth, supabaseClient } from '../context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';

export function Feed() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useFeed();
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Formato não suportado. Use JPG, PNG, GIF ou WEBP.');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB.');
      return;
    }

    setMediaFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadMedia = async (): Promise<string | null> => {
    if (!mediaFile) return null;

    setIsUploading(true);
    try {
      const fileExt = mediaFile.name.split('.').pop();
      const fileName = `${user?.id}-${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabaseClient.storage
        .from('foto')
        .upload(fileName, mediaFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabaseClient.storage
        .from('foto')
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error: any) {
      console.error('Error uploading media:', error);
      alert(error.message || 'Erro ao fazer upload da mídia.');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const handlePost = async () => {
    if (!user || !content.trim()) return;
    
    setIsPosting(true);
    try {
      let mediaUrl: string | null = null;
      
      if (mediaFile) {
        mediaUrl = await uploadMedia();
        if (!mediaUrl) {
          setIsPosting(false);
          return;
        }
      }

      const { error } = await supabaseClient.from('posts').insert({
        content: content.trim(),
        profile_id: user.id,
        media_urls: mediaUrl ? [mediaUrl] : [],
      });
      
      if (error) throw error;
      
      setContent('');
      removeMedia();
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
          
          {mediaPreview && (
            <div className="relative w-full max-w-md">
              <img 
                src={mediaPreview} 
                alt="Preview" 
                className="rounded-2xl max-h-64 w-full object-cover border border-gray-800"
              />
              <button
                onClick={removeMedia}
                className="absolute top-2 right-2 bg-black/80 hover:bg-black text-white p-1.5 rounded-full transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          
          <div className="flex justify-between items-center pt-2 border-t border-gray-900">
            <div className="flex gap-2 text-[#1d9bf0]">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleMediaSelect}
                className="hidden"
                disabled={isUploading || isPosting}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isPosting}
                className="p-2 hover:bg-[#1d9bf0]/10 rounded-full cursor-pointer transition disabled:opacity-50"
                title="Adicionar imagem ou GIF"
              >
                <ImageIcon className="h-5 w-5" />
              </button>
            </div>
            <button 
              onClick={handlePost}
              disabled={!user || isPosting || isUploading || !content.trim()}
              className="bg-[#1d9bf0] text-white font-bold px-5 py-2 rounded-full text-sm hover:bg-[#1a8cd8] transition disabled:opacity-50"
            >
              {isUploading ? 'Enviando...' : isPosting ? 'Postando...' : 'Postar'}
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
                {post.media_urls && post.media_urls.length > 0 && (
                  <div className="mt-3">
                    <img 
                      src={post.media_urls[0]} 
                      alt="Post media" 
                      className="rounded-2xl max-h-96 w-full object-cover border border-gray-800"
                    />
                  </div>
                )}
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
