'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useBoard } from '@/context/BoardContext';

export default function AuthModal() {
  const { isAuthModalOpen, setIsAuthModalOpen } = useBoard();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setLoading(true);
    setError(null);

    try {
      if (isLoginMode) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setIsAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        // Without confirm_email enabled, this automatically logs them in.
        setIsAuthModalOpen(false);
      }
    } catch (err: any) {
      setError(err.message || '인증에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm"
            onClick={() => setIsAuthModalOpen(false)}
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
                       onClick={() => setIsAuthModalOpen(false)}>
                    <X className="w-2 h-2 text-black/50 opacity-0 group-hover/btn:opacity-100" />
                  </div>
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]" />
                  <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]" />
                </div>
                <div className="text-[12px] font-bold text-slate-500 absolute left-1/2 -translate-x-1/2">
                  Account Validation
                </div>
                <div className="w-10"></div>
              </div>

              <div className="p-8">
                <div className="flex flex-col items-center mb-6">
                  <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-3">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">
                    {isLoginMode ? '환영합니다' : '새 계정 만들기'}
                  </h2>
                  <p className="text-[13px] text-slate-500 mt-1 font-medium">
                    {isLoginMode ? 'Wallpaper 사용을 위해 로그인하세요.' : '새로운 다용도 담벼락 계정을 만드세요.'}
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
                    <label className="text-[12px] font-bold text-slate-500 px-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-[#f6f6f6] border border-black/5 rounded-xl text-[13px] font-medium outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                        placeholder="apple@mac.com"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12px] font-bold text-slate-500 px-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-[#f6f6f6] border border-black/5 rounded-xl text-[13px] font-medium outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="mt-2 w-full flex items-center justify-center gap-2 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-[13px] font-bold transition-all shadow-md active:scale-95 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isLoginMode ? '로그인' : '회원가입')}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <button 
                    type="button" 
                    onClick={() => setIsLoginMode(!isLoginMode)}
                    className="text-[12px] font-bold text-slate-400 hover:text-blue-500 transition-colors"
                  >
                    {isLoginMode ? '계정이 없으신가요? 회원가입하기' : '이미 계정이 있으신가요? 로그인하기'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
