'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { LayoutGrid, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import WallBoard from '@/components/WallBoard';
import CreatePostModal from '@/components/CreatePostModal';
import CommentModal from '@/components/CommentModal';
import { useBoard } from '@/context/BoardContext';
import { Lock, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WallPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { setTitle, isCreateModalOpen, setIsCreateModalOpen, user, setIsAuthModalOpen, refreshAllWalls } = useBoard();
  const router = useRouter();
  const [wall, setWall] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [selectedPostForComment, setSelectedPostForComment] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWallAndPosts = useCallback(async () => {
    let { data: wallData } = await supabase
      .from('walls')
      .select('*')
      .eq('slug', slug)
      .single();

    // Auto-create wall if it doesn't exist
    if (!wallData) {
      const { data: newWall, error } = await supabase
        .from('walls')
        .insert([{ slug: slug, title: slug === 'default' ? '담벼락' : slug, theme_config: {} }])
        .select()
        .single();
        
      if (!error && newWall) {
        wallData = newWall;
      }
    }

    if (wallData) {
      setWall(wallData);
      setTitle(wallData.title);
      
      const { data: postsData } = await supabase
        .from('posts')
        .select('*, reactions(*), comments(id)')
        .eq('wall_id', wallData.id)
        .order('created_at', { ascending: false });

      if (postsData) {
        const formattedPosts = postsData.map(post => ({
          ...post,
          reactions: post.reactions.reduce((acc: any, r: any) => {
            acc[r.emoji] = (acc[r.emoji] || 0) + r.count;
            return acc;
          }, {}),
          comment_count: post.comments.length
        }));
        setPosts(formattedPosts);
      }
    }
    setLoading(false);
  }, [slug, setTitle]);

  useEffect(() => {
    fetchWallAndPosts();

    const channel = supabase
      .channel(`wall-${slug}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'posts' },
        () => fetchWallAndPosts()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reactions' },
        () => fetchWallAndPosts()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'comments' },
        () => fetchWallAndPosts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [slug, fetchWallAndPosts]);

  const handleDelete = async (postId: string, password: string): Promise<boolean> => {
    // Check password first
    const { data: post } = await supabase
      .from('posts')
      .select('password')
      .eq('id', postId)
      .single();

    if (post && post.password === password) {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);

      if (!error) {
        setPosts((current) => current.filter(p => p.id !== postId));
        return true;
      }
    }
    return false;
  };

  const handleEdit = async (postId: string, password: string, newContent: string): Promise<boolean> => {
    const { data: post } = await supabase
      .from('posts')
      .select('password')
      .eq('id', postId)
      .single();

    if (post && post.password === password) {
      const { error } = await supabase
        .from('posts')
        .update({ content: newContent })
        .eq('id', postId);

      if (!error) {
        setPosts((current) => current.map(p => p.id === postId ? { ...p, content: newContent } : p));
        return true;
      }
    }
    return false;
  };

  const handlePostSubmit = async (data: any) => {
    if (!wall) return;


    const { error } = await supabase
      .from('posts')
      .insert([
        { 
          wall_id: wall.id, 
          content: data.content, 
          author_name: data.author, 
          password: data.password,
          color: data.color,
          user_id: user ? user.id : null
        }
      ]);

    if (error) {
      console.error('Error posting note:', error);
      alert(`저장 실패! 상세 에러: ${error.message} \n코드: ${error.code} \n세부사항: ${error.details}`);
    } else {
      // Refresh manually if Realtime is delayed or fails
      fetchWallAndPosts();
    }
  };

  const handleReact = async (postId: string, emoji: string) => {
    const storageKey = `react_${postId}_${emoji}`;
    const hasReacted = localStorage.getItem(storageKey);

    // Optimistic update
    setPosts(current => current.map(p => {
      if (p.id === postId) {
        const newReactions = { ...p.reactions };
        if (hasReacted) {
          newReactions[emoji] = Math.max(0, (newReactions[emoji] || 1) - 1);
          if (newReactions[emoji] === 0) delete newReactions[emoji];
        } else {
          newReactions[emoji] = (newReactions[emoji] || 0) + 1;
        }
        return { ...p, reactions: newReactions };
      }
      return p;
    }));

    // Check existing DB state
    const { data: existing } = await supabase
      .from('reactions')
      .select('*')
      .eq('post_id', postId)
      .eq('emoji', emoji)
      .single();

    if (hasReacted) {
      // Undo reaction
      if (existing) {
        const newCount = Math.max(0, existing.count - 1);
        if (newCount === 0) {
          await supabase.from('reactions').delete().eq('id', existing.id);
        } else {
          await supabase.from('reactions').update({ count: newCount }).eq('id', existing.id);
        }
      }
      localStorage.removeItem(storageKey);
    } else {
      // Add reaction
      if (existing) {
        await supabase.from('reactions').update({ count: existing.count + 1 }).eq('id', existing.id);
      } else {
        await supabase.from('reactions').insert([{ post_id: postId, emoji, count: 1 }]);
      }
      localStorage.setItem(storageKey, 'true');
    }
  };

  const handleCommentSubmit = async (postId: string, author: string, content: string) => {
    const { error } = await supabase
      .from('comments')
      .insert([{ post_id: postId, author_name: author, content }]);

    if (error) {
      console.error('Error posting comment:', error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-black/5 border-t-blue-500"></div>
          <span className="text-[13px] font-bold text-black/40 tracking-tight">OS 로딩 중...</span>
        </div>
      </div>
    );
  }

  // Inline Auth Guard
  if (!user) {
    return (
      <div className="relative min-h-[calc(100vh-28px)] flex items-center justify-center -mt-10">
        <div className="absolute inset-0 bg-slate-50 opacity-90 backdrop-blur-sm z-0" />
        <div className="relative z-10 flex flex-col items-center p-10 bg-white rounded-2xl shadow-xl border border-black/5 max-w-sm text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">잠긴 화면</h2>
          <p className="text-[14px] text-slate-500 mt-2 font-medium leading-relaxed">
            이 담벼락을 보려면 로그인이 필요합니다. 계속하려면 시스템에 로그인하세요.
          </p>
          <button 
            onClick={() => setIsAuthModalOpen(true)}
            className="mt-6 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-[13px] rounded-xl transition-all shadow-sm active:scale-95"
          >
            로그인하기
          </button>
        </div>
      </div>
    );
  }

  if (!wall) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-800">Desktop not found</h2>
        <p className="text-slate-500 mt-4 font-medium">요청하신 담벼락을 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-40">
      {/* Desktop Info Bar - Solid macOS Refined */}
      <div className="flex items-center justify-between px-6 py-4 bg-[#f1f1f1] border border-black/10 rounded-2xl shadow-lg mb-12">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h2 className="text-[18px] font-black text-slate-900 tracking-tight leading-tight">
              {wall.title}
            </h2>
            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
              <span className="flex items-center gap-1.5"><LayoutGrid className="h-3 w-3" /> {posts.length} Posts</span>
              <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> 실시간 연동됨</span>
            </div>
          </div>
        </div>

        {/* Delete Category Button - Only for the creator */}
        {user && wall.owner_id === user.id && slug !== 'default' && (
          <button 
            onClick={async () => {
              if (confirm(`정말로 이 카테고리 [${wall.title}] 를 삭제하시겠습니까? 안의 모든 내용이 완전히 삭제됩니다.`)) {
                setLoading(true);
                const { error } = await supabase.from('walls').delete().eq('id', wall.id);
                if (!error) {
                  await refreshAllWalls();
                  router.push('/wall/default');
                } else {
                  setLoading(false);
                  alert('카테고리 삭제에 실패했습니다: ' + error.message);
                }
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-[12px] font-bold transition-colors border border-red-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
            카테고리 삭제
          </button>
        )}
      </div>

      {/* The Wall Board */}
      <WallBoard 
        posts={posts} 
        onDelete={handleDelete} 
        onEdit={handleEdit}
        onReact={handleReact}
        onCommentClick={(postId) => {
          setSelectedPostForComment(postId);
          setIsCommentModalOpen(true);
        }}
      />

      {/* Modals */}
      <CreatePostModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handlePostSubmit}
      />

      {selectedPostForComment && (
        <CommentModal
          isOpen={isCommentModalOpen}
          onClose={() => setIsCommentModalOpen(false)}
          postId={selectedPostForComment}
          onCommentSubmit={handleCommentSubmit}
        />
      )}
    </div>
  );
}
