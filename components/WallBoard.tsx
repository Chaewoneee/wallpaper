'use client';

import { motion } from 'framer-motion';
import PostIt from './PostIt';
import Masonry from 'react-masonry-css';

interface WallBoardProps {
  posts: any[];
  onDelete: (id: string, password: string) => Promise<boolean>;
  onEdit: (id: string, password: string, newContent: string) => Promise<boolean>;
  onReact: (id: string, emoji: string) => void;
  onCommentClick: (id: string) => void;
}

export default function WallBoard({ posts, onDelete, onEdit, onReact, onCommentClick }: WallBoardProps) {
  const breakpointColumnsObj = {
    default: 4,
    1100: 3,
    700: 2,
    500: 1
  };

  if (posts.length === 0) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <p className="text-slate-500 font-bold text-center border-2 border-dashed border-slate-300 rounded-xl p-10">
          아직 포스트잇이 없습니다.<br/>
          하단의 '메모 추가'를 눌러 벽을 채워보세요!
        </p>
      </div>
    );
  }

  return (
    <Masonry
      breakpointCols={breakpointColumnsObj}
      className="flex w-auto -ml-6"
      columnClassName="pl-6 bg-clip-padding"
    >
      {posts.map((post) => (
        <div key={post.id} className="mb-6">
          <PostIt 
            post={post} 
            onDelete={onDelete} 
            onEdit={onEdit}
            onReact={onReact}
            onCommentClick={onCommentClick}
          />
        </div>
      ))}
    </Masonry>
  );
}
