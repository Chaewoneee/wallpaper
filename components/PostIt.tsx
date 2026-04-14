'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SmilePlus, MoreHorizontal, Trash2, Edit2, MessageSquare, Lock } from 'lucide-react';
import { useBoard } from '@/context/BoardContext';
import { supabase } from '@/lib/supabase';

interface Reaction {
  [emoji: string]: number;
}

interface PostItProps {
  post: {
    id: string;
    content: string;
    author_name: string;
    color: string;
    reactions: Reaction;
    comment_count: number;
    created_at: string;
  };
  onDelete: (id: string, password: string) => Promise<boolean>;
  onEdit: (id: string, password: string, newContent: string) => Promise<boolean>;
  onReact: (id: string, emoji: string) => void;
  onCommentClick: (id: string) => void;
}

const EMOJI_OPTIONS = ['👍', '❤️', '😂', '🔥', '👀', '🎉'];

export default function PostIt({ post, onDelete, onEdit, onReact, onCommentClick }: PostItProps) {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isEditAuthMode, setIsEditAuthMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [passwordInput, setPasswordInput] = useState('');
  const [actionError, setActionError] = useState(false);
  
  const { user } = useBoard(); // Auth check for ownership could be used here ultimately

  const handleDelete = async () => {
    const success = await onDelete(post.id, passwordInput);
    if (!success) {
      setActionError(true);
      setTimeout(() => setActionError(false), 2000);
    }
  };

  const handleEditAuth = async () => {
    // Attempt edit with identical content to test password
    const success = await onEdit(post.id, passwordInput, post.content);
    if (!success) {
      setActionError(true);
      setTimeout(() => setActionError(false), 2000);
    } else {
      setIsEditAuthMode(false);
      setIsOptionsOpen(false);
      setIsEditing(true);
      setPasswordInput(''); // Keep successful password in memory if we need it, actually we'll need it when saving
    }
  };

  // Keep password in state, or require it again? 
  // It's better to verify auth, but we need it for the final save. 
  // We'll store verifiedPassword.
  const [verifiedPassword, setVerifiedPassword] = useState('');

  const handleEditAuthCheck = async () => {
    // Verify password directly before allowing edit mode
    const { data: postData } = await supabase
      .from('posts')
      .select('password')
      .eq('id', post.id)
      .single();

    if (postData && postData.password === passwordInput) {
      setVerifiedPassword(passwordInput);
      setIsEditAuthMode(false);
      setIsOptionsOpen(false);
      setIsEditing(true);
      setPasswordInput('');
    } else {
      setActionError(true);
      setTimeout(() => setActionError(false), 2000);
    }
  };

  const handleSaveEdit = async () => {
    const success = await onEdit(post.id, verifiedPassword, editContent);
    if (success) {
      setIsEditing(false);
      setVerifiedPassword('');
    } else {
      alert('비밀번호가 틀리거나 수정에 실패했습니다.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="group relative mac-window flex flex-col min-h-[220px]"
      style={{ backgroundColor: post.color || '#ffffff' }}
    >
      {/* Finder Window Title Bar */}
      <div className="mac-titlebar h-[32px] px-3 flex items-center justify-between shrink-0 transition-colors">
        {/* Traffic Lights */}
        <div className="flex gap-1.5 items-center">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center group/btn" onClick={() => setIsOptionsOpen(!isOptionsOpen)}>
            <X className="w-2 h-2 text-black/50 opacity-0 group-hover/btn:opacity-100" />
          </div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]" />
          <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]" />
        </div>
        
        {/* Finder Title */}
        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
          <span className="text-[12px] font-bold text-slate-600 tracking-tight">{post.author_name}</span>
        </div>

        <div className="w-10"></div> {/* Spacer to center the title */}
      </div>

      {/* Content Area */}
      <div className="p-5 flex-1 flex flex-col relative z-20">
        {isEditing ? (
          <div className="flex-1 flex flex-col gap-2">
            <textarea 
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full h-full min-h-[100px] p-2 bg-black/5 rounded-md border border-black/10 outline-none text-[15px] leading-relaxed text-slate-800 font-medium resize-none focus:bg-white focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-[11px] font-bold text-slate-500 hover:bg-black/5 rounded">취소</button>
              <button onClick={handleSaveEdit} className="px-3 py-1 text-[11px] font-bold text-white bg-blue-500 hover:bg-blue-600 rounded shadow-sm">수정 완료</button>
            </div>
          </div>
        ) : (
          <p className="text-[15px] leading-relaxed text-slate-800 font-medium whitespace-pre-wrap flex-1 break-words">
            {post.content}
          </p>
        )}
        
        <div className="mt-4 flex items-center justify-between opacity-40 group-hover:opacity-100 transition-opacity">
          <div className="text-[10px] font-bold text-slate-500">
            {new Date(post.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Interaction Bar */}
      <div className="px-3 py-2 bg-black/5 border-t border-black/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          {/* Reaction Bubbles */}
          <div className="flex gap-1 flex-wrap">
            {Object.entries(post.reactions || {}).map(([emoji, count]) => (
              <button 
                key={emoji}
                onClick={() => onReact(post.id, emoji)}
                className="flex items-center gap-1 bg-white border border-black/10 px-1.5 py-0.5 rounded-full text-[12px] shadow-sm hover:scale-105 active:scale-95 transition-transform"
              >
                <span>{emoji}</span>
                <span className="font-bold text-slate-600">{count}</span>
              </button>
            ))}
          </div>

          <div className="relative">
            <button 
              onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
              className="p-1.5 rounded-full hover:bg-black/10 text-slate-500 transition-colors"
            >
              <SmilePlus className="w-4 h-4" />
            </button>
            
            <AnimatePresence>
              {isEmojiPickerOpen && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-xl border border-slate-200 p-2 flex gap-1 z-50"
                  onMouseLeave={() => setIsEmojiPickerOpen(false)}
                >
                  {EMOJI_OPTIONS.map(emoji => (
                    <button 
                      key={emoji}
                      onClick={() => {
                        onReact(post.id, emoji);
                        setIsEmojiPickerOpen(false);
                      }}
                      className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-lg text-lg transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button 
          onClick={() => onCommentClick(post.id)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-black/10 shadow-sm text-slate-600 hover:text-blue-500 hover:border-blue-200 transition-colors text-[12px] font-bold"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          {post.comment_count > 0 ? post.comment_count : '댓글'}
        </button>
      </div>

      {/* Delete/Edit Operations Overlay */}
      <AnimatePresence>
        {isOptionsOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/90 z-30 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            {isDeleteMode || isEditAuthMode ? (
              <div className="w-full flex flex-col gap-3">
                <div className="text-center font-bold text-[13px] text-slate-700 mb-1">
                  {isDeleteMode ? '포스트 삭제' : '포스트 수정'}를 위해<br/>비밀번호를 입력하세요
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    maxLength={4}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="0000"
                    className={`w-full bg-white border ${actionError ? 'border-red-500' : 'border-slate-300'} rounded-lg py-2 pl-9 pr-3 text-center text-sm font-mono tracking-widest outline-none focus:border-blue-500 shadow-sm`}
                    autoFocus
                  />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setIsDeleteMode(false); setIsEditAuthMode(false); setIsOptionsOpen(false); }} className="flex-1 py-2 text-[12px] font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">취소</button>
                  <button 
                    onClick={isDeleteMode ? handleDelete : handleEditAuthCheck} 
                    disabled={passwordInput.length !== 4} 
                    className={`flex-1 py-2 text-[12px] font-bold text-white rounded-lg transition-colors disabled:opacity-50 ${isDeleteMode ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'}`}
                  >
                    {isDeleteMode ? '삭제 확인' : '비밀번호 확인'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 w-full max-w-[200px]">
                <button onClick={() => setIsEditAuthMode(true)} className="flex items-center gap-2 p-3 text-[13px] font-bold text-blue-600 bg-white border border-blue-100 rounded-lg hover:bg-blue-50 transition-colors shadow-sm">
                  <Edit2 className="w-4 h-4" /> 포스트 수정
                </button>
                <button onClick={() => setIsDeleteMode(true)} className="flex items-center gap-2 p-3 text-[13px] font-bold text-red-500 bg-white border border-red-100 rounded-lg hover:bg-red-50 transition-colors shadow-sm">
                  <Trash2 className="w-4 h-4" /> 포스트 삭제
                </button>
                <button onClick={() => setIsOptionsOpen(false)} className="py-2 text-[12px] font-bold text-slate-500 mt-2">
                  돌아가기
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// X icon proxy to avoid importing it separately above if missed
function X(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}
