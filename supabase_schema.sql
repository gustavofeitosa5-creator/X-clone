-- Habilitar a extensão UUID genérica se não houver
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABELA PROFILES (Estende auth.users do Supabase)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username VARCHAR(15) UNIQUE NOT NULL,
    display_name VARCHAR(50) NOT NULL,
    avatar_url TEXT,
    bio VARCHAR(160),
    followers_count INT DEFAULT 0 NOT NULL,
    following_count INT DEFAULT 0 NOT NULL,
    posts_count INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. TABELA POSTS
CREATE TABLE public.posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    content VARCHAR(280) NOT NULL,
    media_urls TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    likes_count INT DEFAULT 0 NOT NULL,
    reposts_count INT DEFAULT 0 NOT NULL,
    comments_count INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. TABELA LIKES
CREATE TABLE public.likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_profile_post_like UNIQUE (profile_id, post_id)
);

-- 4. TABELA REPOSTS
CREATE TABLE public.reposts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_profile_post_repost UNIQUE (profile_id, post_id)
);

-- 5. TABELA FOLLOWS
CREATE TABLE public.follows (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    follower_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    following_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_follower_following UNIQUE (follower_id, following_id),
    CONSTRAINT no_self_follow CHECK (follower_id <> following_id)
);

-- 6. TABELA CONVERSATIONS
CREATE TABLE public.conversations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_salt VARCHAR(32) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TABELA INTERMEDIÁRIA CONVERSATION_PARTICIPANTS
CREATE TABLE public.conversation_participants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    CONSTRAINT unique_conversation_participant UNIQUE (conversation_id, profile_id)
);

-- 7. TABELA MESSAGES
CREATE TABLE public.messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    encrypted_content TEXT NOT NULL,
    iv VARCHAR(32) NOT NULL,
    auth_tag VARCHAR(32) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. TABELA NOTIFICATIONS
CREATE TYPE notification_type AS ENUM ('like', 'repost', 'follow', 'mention');

CREATE TABLE public.notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    type notification_type NOT NULL,
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Índices B-Tree Estratégicos para Paginação por Cursor e Desempenho
CREATE INDEX idx_posts_cursor ON public.posts (created_at DESC, id DESC);
CREATE INDEX idx_likes_post ON public.likes (post_id);
CREATE INDEX idx_reposts_post ON public.reposts (post_id);
CREATE INDEX idx_follows_follower ON public.follows (follower_id);
CREATE INDEX idx_follows_following ON public.follows (following_id);
CREATE INDEX idx_messages_cursor ON public.messages (conversation_id, created_at DESC, id DESC);
CREATE INDEX idx_notifications_receiver ON public.notifications (receiver_id, is_read, created_at DESC);

-- HABILITAR ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reposts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS RLS (ROW LEVEL SECURITY)
CREATE POLICY "Profiles públicos visíveis por todos" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Usuários atualizam o próprio profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Posts visíveis por todos" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Usuários autenticados criam posts" ON public.posts FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Usuários deletam os próprios posts" ON public.posts FOR DELETE USING (auth.uid() = profile_id);

CREATE POLICY "Likes visíveis por todos" ON public.likes FOR SELECT USING (true);
CREATE POLICY "Usuários autenticados criam likes" ON public.likes FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Usuários deletam os próprios likes" ON public.likes FOR DELETE USING (auth.uid() = profile_id);

CREATE POLICY "Reposts visíveis por todos" ON public.reposts FOR SELECT USING (true);
CREATE POLICY "Usuários criam reposts" ON public.reposts FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Usuários removem reposts" ON public.reposts FOR DELETE USING (auth.uid() = profile_id);

CREATE POLICY "Follows visíveis por todos" ON public.follows FOR SELECT USING (true);
CREATE POLICY "Usuários realizam follow" ON public.follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Usuários realizam unfollow" ON public.follows FOR DELETE USING (auth.uid() = follower_id);

CREATE POLICY "Participantes visualizam conversas" ON public.conversations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = id AND profile_id = auth.uid())
);

CREATE POLICY "Participantes inserem em conversas" ON public.conversation_participants FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Participantes visualizam membros" ON public.conversation_participants FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.conversation_participants cp WHERE cp.conversation_id = conversation_id AND cp.profile_id = auth.uid())
);

CREATE POLICY "Mensagens visíveis por participantes" ON public.messages FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = messages.conversation_id AND profile_id = auth.uid())
);
CREATE POLICY "Participantes enviam mensagens" ON public.messages FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = messages.conversation_id AND profile_id = auth.uid())
);

CREATE POLICY "Notificações visíveis apenas pelo destinatário" ON public.notifications FOR SELECT USING (auth.uid() = receiver_id);
CREATE POLICY "Modificações pelo próprio dono da notificação" ON public.notifications FOR UPDATE USING (auth.uid() = receiver_id);

-- TRIGGERS: CRIAÇÃO AUTOMÁTICA DE PROFILE SINCRO COM AUTH.USERS
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name, avatar_url, bio)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(gen_random_uuid()::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'Membro do X'),
    NEW.raw_user_meta_data->>'avatar_url',
    ''
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- TRIGGERS ATÔMICOS: ATUALIZAÇÃO DE CONTADORES (POSTS_COUNT, LIKES_COUNT, FOLLOWS)
-- Atualização de Posts_Count
CREATE OR REPLACE FUNCTION public.update_posts_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.profiles SET posts_count = posts_count + 1 WHERE id = NEW.profile_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.profiles SET posts_count = posts_count - 1 WHERE id = OLD.profile_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_posts_count AFTER INSERT OR DELETE ON public.posts FOR EACH ROW EXECUTE FUNCTION public.update_posts_count();

-- Atualização de Likes_Count
CREATE OR REPLACE FUNCTION public.update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.posts SET likes_count = likes_count - 1 WHERE id = OLD.post_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_likes_count AFTER INSERT OR DELETE ON public.likes FOR EACH ROW EXECUTE FUNCTION public.update_likes_count();

-- Atualização de Follows
CREATE OR REPLACE FUNCTION public.update_follows_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.profiles SET following_count = following_count + 1 WHERE id = NEW.follower_id;
        UPDATE public.profiles SET followers_count = followers_count + 1 WHERE id = NEW.following_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.profiles SET following_count = following_count - 1 WHERE id = OLD.follower_id;
        UPDATE public.profiles SET followers_count = followers_count - 1 WHERE id = OLD.following_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_follows_count AFTER INSERT OR DELETE ON public.follows FOR EACH ROW EXECUTE FUNCTION public.update_follows_count();

-- ============================================
-- SUPABASE STORAGE CONFIGURATION
-- ============================================

-- Criar bucket 'foto' para uploads de mídia das postagens
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('foto', 'foto', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Habilitar RLS no storage
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados façam upload de arquivos
CREATE POLICY "Usuários autenticados podem fazer upload de arquivos"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'foto' 
    AND auth.uid() IS NOT NULL
);

-- Política para permitir que qualquer pessoa veja os arquivos públicos
CREATE POLICY "Arquivos públicos são visíveis por todos"
ON storage.objects FOR SELECT
USING (bucket_id = 'foto');

-- Política para permitir que usuários deletem seus próprios arquivos
CREATE POLICY "Usuários podem deletar seus próprios arquivos"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'foto' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);
