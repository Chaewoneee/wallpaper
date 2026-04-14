'use client';

import { motion } from 'framer-motion';
import { PlusCircle, LogIn, LogOut, Home, Layers, CopyPlus } from 'lucide-react';
import Link from 'next/link';
import { useBoard } from '@/context/BoardContext';
import { supabase } from '@/lib/supabase';

export default function Dock() {
  const { 
    setIsCreateModalOpen, 
    setIsMyPostsOpen, 
    setIsAuthModalOpen,
    setIsCreateWallModalOpen,
    user, 
    title 
  } = useBoard();

  const handleAuthAction = async () => {
    if (user) {
      await supabase.auth.signOut();
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const DOCK_ITEMS = [
    { id: 'home', icon: <Home className="h-6 w-6 text-blue-500" />, label: '홈', href: '/' },
    { 
      id: 'add', 
      icon: <PlusCircle className="h-6 w-6 text-green-500" />, 
      label: '포스트잇 추가', 
      action: () => setIsCreateModalOpen(true) 
    },
    { 
      id: 'myposts', 
      icon: <Layers className="h-6 w-6 text-purple-500" />, 
      label: '내가 쓴 포스트잇', 
      action: () => setIsMyPostsOpen(true) 
    },
    ...(user ? [{
      id: 'create-wall',
      icon: <CopyPlus className="h-6 w-6 text-orange-500" />,
      label: '새 담벼락 만들기',
      action: () => setIsCreateWallModalOpen(true)
    }] : []),
    { 
      id: 'auth', 
      icon: user ? <LogOut className="h-6 w-6 text-red-400" /> : <LogIn className="h-6 w-6 text-slate-500" />, 
      label: user ? '로그아웃' : '로그인', 
      action: handleAuthAction 
    },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]">
      <div className="flex items-center gap-3 px-4 py-2 bg-[#f6f6f6] border border-black/10 rounded-[24px] shadow-2xl">
        {DOCK_ITEMS.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ 
              scale: 1.4, 
              translateY: -12,
              transition: { type: 'spring', stiffness: 300, damping: 10 } 
            }}
            onClick={item.action}
            className="group relative flex h-12 w-12 items-center justify-center rounded-xl hover:bg-black/5 transition-colors cursor-pointer"
          >
            {item.href ? (
              <Link href={item.href} className="flex h-full w-full items-center justify-center">
                {item.icon}
              </Link>
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                {item.icon}
              </div>
            )}
            
            {/* Tooltip */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#2a2a2a] px-3 py-1 rounded-md text-[11px] font-bold text-white whitespace-nowrap pointer-events-none shadow-lg">
              {item.label}
            </div>
            
            {/* Active Dot (Placeholder) */}
            {item.id === 'home' && title === 'Wallpaper' && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-black/40" />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
