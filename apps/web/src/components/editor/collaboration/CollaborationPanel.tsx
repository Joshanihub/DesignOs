'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, MessageSquare, Video, VideoOff, Mic, MicOff, Settings, UserPlus, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  cursor?: { x: number; y: number };
  color: string;
  isActive: boolean;
  role: 'owner' | 'editor' | 'viewer';
  isSpeaking?: boolean;
  isMuted?: boolean;
  isVideoOn?: boolean;
}

interface Comment {
  id: string;
  user_id: string;
  userName: string;
  content: string;
  timestamp: Date;
  position?: { x: number; y: number };
  resolved: boolean;
  replies: Comment[];
}

interface CollaborationPanelProps {
  users: User[];
  comments: Comment[];
  currentUser: User;
  isConnected: boolean;
  onUserInvite: (email: string) => void;
  onCommentAdd: (content: string, position?: { x: number; y: number }) => void;
  onCommentResolve: (commentId: string) => void;
  onCommentReply: (commentId: string, content: string) => void;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
}

export const CollaborationPanel: React.FC<CollaborationPanelProps> = ({
  users,
  comments,
  currentUser,
  isConnected,
  onUserInvite,
  onCommentAdd,
  onCommentResolve,
  onCommentReply,
  onToggleVideo,
  onToggleAudio,
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'comments'>('users');
  const [inviteEmail, setInviteEmail] = useState('');
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [comments]);

  const handleInvite = () => {
    if (inviteEmail.trim()) {
      onUserInvite(inviteEmail.trim());
      setInviteEmail('');
    }
  };

  const handleCommentSubmit = () => {
    if (newComment.trim()) {
      onCommentAdd(newComment.trim());
      setNewComment('');
    }
  };

  const handleReplySubmit = (commentId: string) => {
    if (replyContent.trim()) {
      onCommentReply(commentId, replyContent.trim());
      setReplyContent('');
      setReplyingTo(null);
    }
  };

  const activeUsers = users.filter(user => user.isActive);
  const unresolvedComments = comments.filter(comment => !comment.resolved);

  return (
    <Card className="bg-[var(--dark)] border-[var(--border)] h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--gold)]" />
            <h3 className="text-lg font-semibold text-[var(--text)]">Collaboration</h3>
            <Badge variant={isConnected ? 'default' : 'destructive'} className="ml-2">
              {isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onToggleAudio}
              className="border-[var(--border)] hover:bg-[var(--gold)]/10"
            >
              <Mic className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onToggleVideo}
              className="border-[var(--border)] hover:bg-[var(--gold)]/10"
            >
              <Video className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-[var(--border)] hover:bg-[var(--gold)]/10"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'users' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('users')}
            className={activeTab === 'users' ? 'bg-[var(--gold)] text-black' : 'text-[var(--text-muted)]'}
          >
            Users ({activeUsers.length})
          </Button>
          <Button
            variant={activeTab === 'comments' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('comments')}
            className={activeTab === 'comments' ? 'bg-[var(--gold)] text-black' : 'text-[var(--text-muted)]'}
          >
            Comments ({unresolvedComments.length})
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'users' ? (
            <motion.div
              key="users"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="h-full flex flex-col"
            >
              {/* Invite User */}
              <div className="p-4 border-b border-[var(--border)]">
                <div className="flex gap-2">
                  <Input
                    placeholder="Invite by email..."
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleInvite()}
                    className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)]"
                  />
                  <Button
                    size="sm"
                    onClick={handleInvite}
                    className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-black"
                  >
                    <UserPlus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Users List */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {users.map((user) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        user.id === currentUser.id ? 'bg-[var(--gold)]/10' : 'bg-[var(--dark2)]'
                      }`}
                    >
                      <div className="relative">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback style={{ backgroundColor: user.color }}>
                            {user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div
                          className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[var(--dark)] ${
                            user.isActive ? 'bg-green-500' : 'bg-gray-500'
                          }`}
                        />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[var(--text)]">
                            {user.name}
                          </span>
                          {user.id === currentUser.id && (
                            <Badge variant="outline" className="text-xs">
                              You
                            </Badge>
                          )}
                          {user.role === 'owner' && (
                            <Crown className="w-3 h-3 text-[var(--gold)]" />
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {user.email}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {user.isMuted && <MicOff className="w-3 h-3 text-red-500" />}
                        {!user.isVideoOn && <VideoOff className="w-3 h-3 text-red-500" />}
                        {user.isSpeaking && (
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </motion.div>
          ) : (
            <motion.div
              key="comments"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full flex flex-col"
            >
              {/* New Comment */}
              <div className="p-4 border-b border-[var(--border)]">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit()}
                    className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)]"
                  />
                  <Button
                    size="sm"
                    onClick={handleCommentSubmit}
                    className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-black"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Comments List */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3 rounded-lg ${
                        comment.resolved ? 'bg-[var(--dark2)]/50 opacity-60' : 'bg-[var(--dark2)]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>
                            {comment.userName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-[var(--text)]">
                              {comment.userName}
                            </span>
                            <span className="text-xs text-[var(--text-muted)]">
                              {comment.timestamp.toLocaleTimeString()}
                            </span>
                            {comment.resolved && (
                              <Badge variant="secondary" className="text-xs">
                                Resolved
                              </Badge>
                            )}
                          </div>
                          
                          <p className="text-sm text-[var(--text)] mb-2">
                            {comment.content}
                          </p>

                          {/* Replies */}
                          {comment.replies.length > 0 && (
                            <div className="space-y-2 ml-4">
                              {comment.replies.map((reply) => (
                                <div key={reply.id} className="flex items-start gap-2">
                                  <Avatar className="w-6 h-6">
                                    <AvatarFallback className="text-xs">
                                      {reply.userName.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-xs font-medium text-[var(--text)]">
                                        {reply.userName}
                                      </span>
                                      <span className="text-xs text-[var(--text-muted)]">
                                        {reply.timestamp.toLocaleTimeString()}
                                      </span>
                                    </div>
                                    <p className="text-xs text-[var(--text)]">
                                      {reply.content}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Reply Input */}
                          {replyingTo === comment.id && (
                            <div className="flex gap-2 mt-2">
                              <Input
                                placeholder="Write a reply..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleReplySubmit(comment.id)}
                                className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)] text-sm"
                                autoFocus
                              />
                              <Button
                                size="sm"
                                onClick={() => handleReplySubmit(comment.id)}
                                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-black"
                              >
                                Reply
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setReplyingTo(null)}
                                className="text-[var(--text-muted)]"
                              >
                                Cancel
                              </Button>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex gap-2 mt-2">
                            {!comment.resolved && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onCommentResolve(comment.id)}
                                className="text-xs text-[var(--text-muted)] hover:text-[var(--gold)]"
                              >
                                Resolve
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setReplyingTo(comment.id)}
                              className="text-xs text-[var(--text-muted)] hover:text-[var(--gold)]"
                            >
                              Reply
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div ref={commentsEndRef} />
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
};

