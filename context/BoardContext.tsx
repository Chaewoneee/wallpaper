'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';

interface BoardContextType {
  title: string;
  setTitle: (title: string) => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  isMyPostsOpen: boolean;
  setIsMyPostsOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isCreateWallModalOpen: boolean;
  setIsCreateWallModalOpen: (open: boolean) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  allWalls: any[];
  refreshAllWalls: () => Promise<void>;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

export function BoardProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState('Wallpaper');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMyPostsOpen, setIsMyPostsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCreateWallModalOpen, setIsCreateWallModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [allWalls, setAllWalls] = useState<any[]>([]);

  const refreshAllWalls = async () => {
    // We now fetch ALL walls so everyone sees the global list.
    // Auth is still required to interact.
    if (!user) {
      setAllWalls([]);
      return;
    }
    const { data } = await supabase
      .from('walls')
      .select('*')
      // No owner_id filter so everyone sees it!
      .order('created_at', { ascending: true }); // 만드는 순서대로 (오래된 순)
    
    if (data) {
      // 'default' 슬러그(담벼락)를 무조건 맨 앞으로 빼고 나머지를 붙임
      const defaultWall = data.find(w => w.slug === 'default');
      const otherWalls = data.filter(w => w.slug !== 'default');
      
      if (defaultWall) {
        setAllWalls([defaultWall, ...otherWalls]);
      } else {
        setAllWalls(otherWalls);
      }
    }
  };

  useEffect(() => {
    refreshAllWalls();
  }, [user]);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <BoardContext.Provider value={{ 
      title, setTitle, 
      isCreateModalOpen, setIsCreateModalOpen,
      isMyPostsOpen, setIsMyPostsOpen,
      isAuthModalOpen, setIsAuthModalOpen,
      isCreateWallModalOpen, setIsCreateWallModalOpen,
      user, setUser,
      allWalls, refreshAllWalls
    }}>
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const context = useContext(BoardContext);
  if (context === undefined) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
}

