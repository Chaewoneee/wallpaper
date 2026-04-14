'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Network, CopyPlus, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useBoard } from '@/context/BoardContext';
import { useRouter } from 'next/navigation';

export default function CreateWallModal() {
  const { isCreateWallModalOpen, setIsCreateWallModalOpen, user, refreshAllWalls } = useBoard();
  const router = useRouter();
  
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    if (!user) {
      setError('로그인이 필요한 기능입니다. 먼저 시스템에 로그인하세요.');
      return;
    }

    // Auto-generate a unique slug behind the scenes
    const generatedSlug = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substring(2, 8);

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('walls')
        .insert([{ 
          slug: generatedSlug, 
          title: title,
          theme_config: {},
          owner_id: user.id
        }])
        .select()
        .single();
        
      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          throw new Error('이미 사용 중인 주소입니다. 다른 주소를 입력하세요.');
        }
        throw error;
      }
      
      await refreshAllWalls();
      setIsCreateWallModalOpen(false);
      setTitle('');
      router.push(`/wall/${generatedSlug}`);
    } catch (err: any) {
      setError(err.message || '담벼락 생성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isCreateWallModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm"
            onClick={() => setIsCreateWallModalOpen(false)}
          />

          <div className="fixed inset-0 z-[111] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-[14px] bg-white shadow-2xl border border-black/10 text-slate-900 overflow-hidden"
            >
              {/* macOS Title Bar */}
              <div className="flex px-4 py-3 bg-[#e8e8e8] border-b border-black/10 items-center justify-between">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] cursor-pointer flex items-center justify-center group/btn" 
                       onClick={() => setIsCreateWallModalOpen(false)}>
                    <X className="w-2 h-2 text-black/50 opacity-0 group-hover/btn:opacity-100" />
                  </div>
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]" />
                  <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]" />
                </div>
                <div className="text-[12px] font-bold text-slate-500 absolute left-1/2 -translate-x-1/2">
                  New Wall
                </div>
                <div className="w-10"></div>
              </div>

              <div className="p-8">
                <div className="flex flex-col items-center mb-6 text-center">
                  <div className="w-14 h-14 bg-orange-100 text-orange-500 rounded-2xl flex items-center justify-center mb-3">
                    <CopyPlus className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">새 담벼락 개설</h2>
                  <p className="text-[13px] text-slate-500 mt-1 font-medium">
                    새로운 프로젝트나 소통 공간을 만드세요!
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-[12px] font-bold flex gap-2 items-center">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <p>{error}</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <label className="text-[12px] font-bold text-slate-500 px-1">카테고리 (담벼락) 이름</label>
                    <input 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 bg-[#f6f6f6] border border-black/5 rounded-xl text-[13px] font-medium outline-none focus:bg-white focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all text-center"
                      placeholder="예) 웹 디자인 피드백 보드"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading || !title}
                    className="mt-2 w-full flex items-center justify-center gap-2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold transition-all shadow-md active:scale-95 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : '담벼락 만들기'}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
