'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Layers, Trash2 } from 'lucide-react';
import { useBoard } from '@/context/BoardContext';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SystemModals() {
  const { isMyPostsOpen, setIsMyPostsOpen, user, setIsAuthModalOpen } = useBoard();
  const [myPosts, setMyPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isMyPostsOpen && user) {
      fetchMyPosts();
    }
  }, [isMyPostsOpen, user]);

  const fetchMyPosts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('posts')
      .select('*, walls!inner(title, slug)')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });
      
    if (data) {
      setMyPosts(data);
    }
    setLoading(false);
  };

  const handleDeleteMyPost = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('식별된 본인의 포스트잇이므로 비밀번호 없이 즉각 삭제할 수 있습니다. 정말 삭제하시겠습니까?')) return;
    
    const { error } = await supabase.from('posts').delete().eq('id', postId);
    if (!error) {
      setMyPosts(current => current.filter(p => p.id !== postId));
    }
  };

  return (
    <AnimatePresence>
      {/* My Posts Modal */}
      {isMyPostsOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsMyPostsOpen(false)}
            className="fixed inset-0 z-[150] bg-black/40" 
          />
          <div className="fixed inset-0 z-[151] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-black/10 overflow-hidden flex flex-col max-h-[70vh] pointer-events-auto"
            >
              <div className="flex items-center justify-between px-6 py-4 bg-[#f1f1f1] border-b border-black/10">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-purple-500" />
                  <span className="text-sm font-bold text-slate-700 tracking-tight">내가 작성한 포스트잇</span>
                </div>
                <button onClick={() => setIsMyPostsOpen(false)} className="p-1 rounded-full hover:bg-black/5 opacity-40">
                  <X className="h-4 w-4" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#f8f8f8]">
                {!user ? (
                  <div className="py-20 flex flex-col items-center text-center opacity-50">
                    <Layers className="h-10 w-10 mb-3" />
                    <p className="text-[13px] font-bold">나의 기록을 모아보려면 먼저 시스템에 로그인하세요.</p>
                    <button 
                      onClick={() => {
                        setIsMyPostsOpen(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      로그인하기
                    </button>
                  </div>
                ) : loading ? (
                  <div className="py-10 text-center opacity-40 text-sm font-bold">로딩 중...</div>
                ) : myPosts.length === 0 ? (
                  <div className="py-20 text-center opacity-40 text-[13px] font-bold">
                    아직 작성한 포스트잇이 없습니다.
                  </div>
                ) : (
                  myPosts.map(post => (
                    <div 
                      key={post.id} 
                      onClick={() => {
                        setIsMyPostsOpen(false);
                        router.push(`/wall/${post.walls.slug}`);
                      }}
                      className="p-4 bg-white rounded-lg border border-black/10 shadow-sm hover:border-purple-200 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-2 text-[11px] font-bold uppercase tracking-widest opacity-40">
                        <span>{post.walls.title}</span>
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-[14px] font-medium text-slate-800 leading-relaxed mb-3 line-clamp-3">
                        {post.content}
                      </p>
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => handleDeleteMyPost(post.id, e)}
                          className="text-[11px] font-black text-slate-400 hover:text-red-500 flex items-center gap-1 bg-black/5 hover:bg-red-50 px-2 py-1 rounded-md transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> 비밀번호 없이 삭제
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
