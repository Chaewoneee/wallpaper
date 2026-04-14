'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Lock, User, UserCheck } from 'lucide-react';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { content: string; author: string; password: string; isAnonymous: boolean; color: string }) => void;
}

const COLORS = [
  { name: 'Default', value: '#ffffff' },
  { name: 'Mint', value: '#d1fae5' },
  { name: 'Rose', value: '#ffe4e6' },
  { name: 'Lavender', value: '#ede9fe' },
  { name: 'Sky', value: '#e0f2fe' },
  { name: 'Lemon', value: '#fef9c3' },
];

export default function CreatePostModal({ isOpen, onClose, onSubmit }: CreatePostModalProps) {
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [password, setPassword] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [selectedColor, setSelectedColor] = useState(COLORS[0].value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || password.length !== 4) return;
    onSubmit({ content, author: isAnonymous ? 'Anonymous' : author, password, isAnonymous, color: selectedColor });
    setContent('');
    setAuthor('');
    setPassword('');
    setIsAnonymous(true);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/50"
          />

          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl border border-black/10 text-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 bg-[#f1f1f1] border-b border-black/10">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-[#ff5f56] shadow-sm border border-black/10" />
                  <span className="text-sm font-bold tracking-tight text-slate-700">새 포스트잇 작성</span>
                </div>
                <button onClick={onClose} className="rounded-full p-1 hover:bg-black/5 transition-colors">
                  <X className="h-4 w-4 opacity-40" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold opacity-50 uppercase tracking-widest pl-1">내용</label>
                  <textarea
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="낙서를 남겨보세요..."
                    className="h-28 w-full rounded-lg border border-black/10 bg-[#f8f8f8] p-3 text-[14px] outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all resize-none shadow-inner"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-bold opacity-50 uppercase tracking-widest pl-1">비밀번호 (4자리)</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 opacity-30" />
                      <input
                        type="password"
                        required
                        maxLength={4}
                        pattern="\d{4}"
                        value={password}
                        onChange={(e) => setPassword(e.target.value.replace(/\D/g, ''))}
                        placeholder="0000"
                        className="w-full rounded-lg border border-black/10 bg-[#f8f8f8] py-2.5 pl-9 pr-3 text-[14px] outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all font-mono tracking-widest shadow-inner relative z-10"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="mb-1.5 block text-[12px] font-bold opacity-50 uppercase tracking-widest pl-1">작성 방식</label>
                    <div className="flex bg-[#f1f1f1] border border-black/5 rounded-lg p-1.5 shadow-inner">
                      <button
                        type="button"
                        onClick={() => setIsAnonymous(true)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[12px] font-bold transition-all ${isAnonymous ? 'bg-white shadow-sm border border-black/5 text-blue-600' : 'opacity-40 hover:opacity-100'}`}
                      >
                        <User className="h-3 w-3" /> 익명
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAnonymous(false)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[12px] font-bold transition-all ${!isAnonymous ? 'bg-white shadow-sm border border-black/5 text-blue-600' : 'opacity-40 hover:opacity-100'}`}
                      >
                        <UserCheck className="h-3 w-3" /> 실명
                      </button>
                    </div>
                  </div>
                </div>

                {!isAnonymous && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="overflow-hidden"
                  >
                    <label className="mb-1.5 block text-[12px] font-bold opacity-50 uppercase tracking-widest pl-1">별명</label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="닉네임을 입력하세요"
                      className="w-full rounded-lg border border-black/10 bg-[#f8f8f8] py-2.5 px-3 text-[14px] outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </motion.div>
                )}

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold opacity-50 uppercase tracking-widest pl-1">색상 선택</label>
                  <div className="flex gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color.value)}
                        className={`h-7 w-7 rounded-md border-2 transition-all ${selectedColor === color.value ? 'border-blue-500 scale-110 shadow-lg' : 'border-black/5 hover:scale-105'}`}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!content.trim() || password.length !== 4}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-[15px] font-bold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 active:scale-[0.98]"
                >
                  작성 완료 <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
