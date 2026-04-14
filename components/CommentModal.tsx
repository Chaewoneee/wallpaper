'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Comment {
  id: string;
  content: string;
  author_name: string;
  created_at: string;
}

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  onCommentSubmit: (postId: string, author: string, content: string) => void;
}

export default function CommentModal({ isOpen, onClose, postId, onCommentSubmit }: CommentModalProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [author, setAuthor] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleDeleteComment = async (commentId: string) => {
    if (confirm('이 댓글을 정말 삭제하시겠습니까?')) {
      const { error } = await supabase.from('comments').delete().eq('id', commentId);
      if (!error) {
        setComments(current => current.filter(c => c.id !== commentId));
      }
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (!editContent.trim()) return;
    const { error } = await supabase.from('comments').update({ content: editContent }).eq('id', commentId);
    if (!error) {
      setComments(current => current.map(c => c.id === commentId ? { ...c, content: editContent } : c));
      setEditingId(null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [isOpen, postId]);

  const fetchComments = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    
    if (data) {
      setComments(data);
    }
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    const finalAuthor = author.trim() || 'Anonymous';
    onCommentSubmit(postId, finalAuthor, newComment);
    setNewComment('');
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
            className="fixed inset-0 z-[110] bg-black/50"
          />

          <div className="fixed inset-0 z-[111] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl border border-black/10 text-slate-900 flex flex-col max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 bg-[#f1f1f1] border-b border-black/10">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-bold tracking-tight text-slate-700">댓글</span>
                </div>
                <button onClick={onClose} className="rounded-full p-1 hover:bg-black/5 transition-colors">
                  <X className="h-4 w-4 opacity-40" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
                {loading ? (
                  <div className="text-center py-10 opacity-40 text-sm font-bold">로딩 중...</div>
                ) : comments.length === 0 ? (
                  <div className="text-center py-10 opacity-40 text-sm font-bold">첫 댓글을 남겨보세요!</div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="group flex flex-col gap-1.5 p-3.5 rounded-lg bg-slate-50 border border-slate-100 relative">
                      <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest">{comment.author_name}</span>
                      
                      {editingId === comment.id ? (
                        <div className="flex flex-col gap-2 mt-1">
                          <textarea 
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full p-2 text-[13px] bg-white border border-blue-200 rounded outline-none focus:ring-1 focus:ring-blue-400 resize-none"
                            rows={2}
                          />
                          <div className="flex justify-end gap-2">
                            <button onClick={() => setEditingId(null)} className="text-[11px] font-bold text-slate-500 hover:text-slate-700">취소</button>
                            <button onClick={() => handleEditComment(comment.id)} className="text-[11px] font-bold text-blue-600 hover:text-blue-800">저장</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-[13px] text-slate-700 leading-relaxed font-medium">{comment.content}</p>
                          <span className="text-[9px] opacity-40 mt-1 font-bold">
                            {new Date(comment.created_at).toLocaleString()}
                          </span>
                          <div className="absolute top-2 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                            <button 
                              onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }}
                              className="text-[11px] font-bold text-slate-400 hover:text-blue-500"
                            >
                              수정
                            </button>
                            <button 
                              onClick={() => handleDeleteComment(comment.id)}
                              className="text-[11px] font-bold text-slate-400 hover:text-red-500"
                            >
                              삭제
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSubmit} className="p-4 bg-[#f8f8f8] border-t border-black/5 flex flex-col gap-3">
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="별명"
                    className="col-span-1 rounded-lg border border-black/10 bg-white py-2 px-3 text-[12px] font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="댓글을 입력하세요..."
                    className="col-span-2 rounded-lg border border-black/10 bg-white py-2 px-3 text-[12px] font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[13px] font-bold transition-all disabled:opacity-50 shadow-md shadow-blue-500/20"
                >
                  댓글 등록 <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
