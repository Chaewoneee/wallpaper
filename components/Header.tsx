'use client';

import { useState, useEffect } from 'react';
import { Apple, Wifi, Battery, Search, ChevronDown } from 'lucide-react';
import { useBoard } from '@/context/BoardContext';

import { useRouter } from 'next/navigation';
// Added useRouter inside component

export default function Header() {
  const [time, setTime] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { title, allWalls, setIsCreateWallModalOpen, user, setIsAuthModalOpen } = useBoard();
  const router = useRouter();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full h-[28px] bg-[#f1f1f1] border-b border-[#d4d4d4] z-[100] flex justify-between items-center px-4 text-[13px] font-medium text-slate-800 shadow-sm relative">
      <div className="flex flex-1 items-center gap-4">
        <Apple className="h-4 w-4" />
        
        {/* Interactive Wall Switcher */}
        <div className="flex items-center gap-1.5 relative">
          <span className="font-bold cursor-default">Wallpaper</span>
          <span className="opacity-40">/</span>
          
          <div 
            className="flex items-center gap-1 font-bold cursor-pointer bg-black/5 hover:bg-black/10 px-2 py-0.5 rounded-md transition-colors border border-black/5"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span className="text-blue-600">{title}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          {/* MacOS native style dropdown */}
          {isDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute top-full left-16 mt-1 w-56 bg-white/95 backdrop-blur-md border border-[#c4c4c4] shadow-[0_5px_15px_rgba(0,0,0,0.15)] rounded-md py-1 z-50 overflow-hidden divide-y divide-[#e5e5e5]">
                <div className="py-1 max-h-[300px] overflow-y-auto">
                  {allWalls && allWalls.length > 0 ? (
                    allWalls.map((w: any) => (
                      <button
                        key={w.id}
                        onClick={() => {
                          setIsDropdownOpen(false);
                          router.push(`/wall/${w.slug}`);
                        }}
                        className={`w-full text-left px-4 py-1 text-[13px] hover:bg-blue-500 hover:text-white transition-colors flex items-center justify-between group ${w.title === title ? 'font-bold' : 'font-medium'}`}
                      >
                        {w.title}
                        {w.title === title && <span className="text-black opacity-50 group-hover:text-white">✓</span>}
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-1 text-[13px] text-slate-400 opacity-70 italic">담벼락이 없습니다</div>
                  )}
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      if (!user) {
                        setIsAuthModalOpen(true);
                      } else {
                        setIsCreateWallModalOpen(true);
                      }
                    }}
                    className="w-full text-left px-4 py-1 text-[13px] font-medium hover:bg-blue-500 hover:text-white transition-colors"
                  >
                    새 담벼락 만들기...
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="hidden sm:flex gap-1 ml-2">
          <span className="cursor-default hover:bg-black/10 px-2 rounded">File</span>
          <span className="cursor-default hover:bg-black/10 px-2 rounded">Edit</span>
          <span className="cursor-default hover:bg-black/10 px-2 rounded">View</span>
          <span className="cursor-default hover:bg-black/10 px-2 rounded">Window</span>
          <span className="cursor-default hover:bg-black/10 px-2 rounded">Help</span>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Search className="h-3 w-3" />
        <Wifi className="h-3 w-3" />
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-bold">100%</span>
          <Battery className="h-4 w-4" />
        </div>
        <span className="pl-2">{time}</span>
      </div>
    </header>
  );
}
