import { useInfiniteQuery } from '@tanstack/react-query';

export interface Post {
  id: string;
  content: string;
  media_urls: string[];
  likes_count: number;
  reposts_count: number;
  comments_count: number;
  created_at: string;
  profiles: {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string | null;
  };
}

interface FeedResponse {
  items: Post[];
  nextCursor: string | null;
}



import { supabaseClient } from '../context/AuthContext';

const fetchFeedApi = async ({ pageParam }: { pageParam: string | undefined }): Promise<FeedResponse> => {
  let query = supabaseClient
    .from('posts')
    .select(`
      id, content, media_urls, likes_count, reposts_count, comments_count, created_at,
      profiles (id, username, display_name, avatar_url)
    `)
    .order('created_at', { ascending: false })
    .limit(20);

  if (pageParam) {
    // Basic pagination for Supabase if no complex cursor logic is needed for this demo
    // In a real app, you'd use the provided backend logic
    query = query.lt('created_at', pageParam);
  }

  const { data, error } = await query;
  
  if (error) {
    console.error("Error fetching real feed:", error);
    return { items: [], nextCursor: null };
  }

  const items = (data as any[]) || [];
  const nextCursor = items.length === 20 ? items[items.length - 1].created_at : null;

  return {
    items,
    nextCursor
  };
};

export function useFeed() {
  return useInfiniteQuery<FeedResponse, Error, any, any, string | undefined>({
    queryKey: ['global-feed'],
    queryFn: fetchFeedApi,
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
