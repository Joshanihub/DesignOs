'use client';

import React, { useState } from 'react';
import { useCanvasStore, Comment } from '@/store/canvas-store';
import { MessageCircle, Send, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const CommentOverlay: React.FC = () => {
  const comments = useCanvasStore(state => state.comments);
  const activeTool = useCanvasStore(state => state.activeTool);
  const addComment = useCanvasStore(state => state.addComment);
  const resolveComment = useCanvasStore(state => state.resolveComment);
  const viewport = useCanvasStore(state => state.viewport);
  
  const [newCommentPos, setNewCommentPos] = useState<{ x: number, y: number } | null>(null);
  const [commentText, setCommentText] = useState('');
  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(null);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (activeTool !== 'comment') return;
    const x = (e.clientX - viewport.x) / viewport.scale;
    const y = (e.clientY - viewport.y) / viewport.scale;
    setNewCommentPos({ x, y });
    setSelectedCommentId(null);
  };

  const handleSubmit = () => {
    if (commentText.trim() && newCommentPos) {
      addComment(commentText, newCommentPos.x, newCommentPos.y);
      setCommentText('');
      setNewCommentPos(null);
    }
  };

  return (
    <div className="absolute inset-0 z-[70] pointer-events-none" onClick={handleCanvasClick}>
      {/* Background click handler when tool is active */}
      {activeTool === 'comment' && (
        <div className="absolute inset-0 pointer-events-auto cursor-crosshair" />
      )}

      {/* Existing Comments */}
      {comments.filter(c => !c.resolved).map(comment => (
        <div 
          key={comment.id}
          className="absolute pointer-events-auto"
          style={{ 
            left: comment.x * viewport.scale + viewport.x, 
            top: comment.y * viewport.scale + viewport.y 
          }}
        >
          <div 
            className="w-6 h-6 -translate-x-1/2 -translate-y-1/2 bg-[var(--gold)] rounded-full border-2 border-[var(--dark2)] shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
            onClick={() => setSelectedCommentId(comment.id === selectedCommentId ? null : comment.id)}
          >
            <MessageCircle className="w-3 h-3 text-black fill-black" />
          </div>

          <AnimatePresence>
            {selectedCommentId === comment.id && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-4 left-0 w-64 bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-2xl p-4 flex flex-col gap-3 z-50"
              >
                <div className="flex items-center justify-between">
                   <span className="font-bold text-[11px] text-[var(--gold)]">{comment.authorName}</span>
                   <span className="text-[9px] text-[var(--text-muted)]">{new Date(comment.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-[11px] leading-relaxed">{comment.text}</p>
                <div className="flex items-center justify-end gap-2 mt-1 pt-3 border-t border-[var(--border)]">
                   <button 
                     onClick={() => resolveComment(comment.id)}
                     className="flex items-center gap-1.5 px-2 py-1 rounded bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors text-[10px] font-bold"
                   >
                     <Check className="w-3 h-3" /> RESOLVE
                   </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {/* New Comment Input */}
      <AnimatePresence>
        {newCommentPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute pointer-events-auto"
            style={{ 
              left: newCommentPos.x * viewport.scale + viewport.x, 
              top: newCommentPos.y * viewport.scale + viewport.y 
            }}
          >
            <div className="w-6 h-6 -translate-x-1/2 -translate-y-1/2 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
              <MessageCircle className="w-3 h-3 text-white fill-white" />
            </div>
            <div className="absolute top-4 left-0 w-64 bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-2xl p-3 flex flex-col gap-2">
               <textarea 
                  autoFocus
                  placeholder="Add a comment..."
                  className="w-full bg-[var(--dark)] border border-[var(--border)] rounded-lg p-2 text-[11px] outline-none focus:border-blue-500 resize-none h-20"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
               />
               <div className="flex justify-end gap-2">
                  <button onClick={() => setNewCommentPos(null)} className="px-3 py-1 text-[10px] font-bold text-[var(--text-muted)] hover:text-white uppercase">Cancel</button>
                  <button onClick={handleSubmit} className="px-3 py-1 bg-blue-500 text-white rounded text-[10px] font-bold flex items-center gap-1 uppercase hover:bg-blue-600 transition-colors">
                    <Send className="w-3 h-3" /> Post
                  </button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
