"use client"

import { useState, useEffect, useRef } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { 
  MessageSquare, 
  Reply, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  Send,
  AtSign,
  AlertCircle
} from 'lucide-react'

interface Comment {
  id: string
  content: string
  elementId?: string
  isResolved: boolean
  createdat: string
  author: {
    id: string
    name: string
    avatar?: string
  }
  replies?: Comment[]
  parentId?: string
}

interface CommentSystemProps {
  projectId: string
  elementId?: string
  designReviewMode?: boolean
  onCommentAdded?: (comment: Comment) => void
  onCommentResolved?: (commentId: string) => void
}

export function CommentSystem({ 
  projectId, 
  elementId, 
  designReviewMode = false,
  onCommentAdded,
  onCommentResolved 
}: CommentSystemProps) {
  const { user, isSignedIn } = useUnifiedAuth()
  const { toast } = useToast()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [editingComment, setEditingComment] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (projectId) {
      fetchComments()
    }
  }, [projectId, elementId])

  const fetchComments = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (elementId) params.append('elementId', elementId)
      
      const response = await fetch(`/api/projects/${projectId}/comments?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setComments(data.comments || [])
      } else {
        throw new Error(data.error || 'Failed to fetch comments')
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error)
      toast({
        title: "Error",
        description: "Failed to load comments",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const addComment = async () => {
    if (!newComment.trim() || !isSignedIn) return

    try {
      const response = await fetch(`/api/projects/${projectId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newComment,
          elementId,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setComments(prev => [data.comment, ...prev])
        setNewComment('')
        toast({
          title: "Comment added",
          description: "Your comment has been posted successfully",
        })
        onCommentAdded?.(data.comment)
      } else {
        throw new Error(data.error || 'Failed to add comment')
      }
    } catch (error) {
      console.error('Failed to add comment:', error)
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      })
    }
  }

  const addReply = async (parentId: string) => {
    if (!replyText.trim() || !isSignedIn) return

    try {
      const response = await fetch(`/api/projects/${projectId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: replyText,
          elementId,
          parentId,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setComments(prev => 
          prev.map(comment => 
            comment.id === parentId 
              ? { ...comment, replies: [...(comment.replies || []), data.comment] }
              : comment
          )
        )
        setReplyText('')
        setReplyingTo(null)
        toast({
          title: "Reply added",
          description: "Your reply has been posted successfully",
        })
      } else {
        throw new Error(data.error || 'Failed to add reply')
      }
    } catch (error) {
      console.error('Failed to add reply:', error)
      toast({
        title: "Error",
        description: "Failed to add reply",
        variant: "destructive",
      })
    }
  }

  const updateComment = async (commentId: string) => {
    if (!editText.trim()) return

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: editText,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setComments(prev => 
          prev.map(comment => 
            comment.id === commentId 
              ? data.comment
              : comment
          )
        )
        setEditingComment(null)
        setEditText('')
        toast({
          title: "Comment updated",
          description: "Your comment has been updated successfully",
        })
      } else {
        throw new Error(data.error || 'Failed to update comment')
      }
    } catch (error) {
      console.error('Failed to update comment:', error)
      toast({
        title: "Error",
        description: "Failed to update comment",
        variant: "destructive",
      })
    }
  }

  const resolveComment = async (commentId: string) => {
    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isResolved: true,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setComments(prev => 
          prev.map(comment => 
            comment.id === commentId 
              ? data.comment
              : comment
          )
        )
        toast({
          title: "Comment resolved",
          description: "The comment has been marked as resolved",
        })
        onCommentResolved?.(commentId)
      } else {
        throw new Error(data.error || 'Failed to resolve comment')
      }
    } catch (error) {
      console.error('Failed to resolve comment:', error)
      toast({
        title: "Error",
        description: "Failed to resolve comment",
        variant: "destructive",
      })
    }
  }

  const deleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setComments(prev => prev.filter(comment => comment.id !== commentId))
        toast({
          title: "Comment deleted",
          description: "The comment has been deleted successfully",
        })
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete comment')
      }
    } catch (error) {
      console.error('Failed to delete comment:', error)
      toast({
        title: "Error",
        description: "Failed to delete comment",
        variant: "destructive",
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => {
    const isAuthor = user?.id === comment.author.id
    const canEdit = isAuthor || !designReviewMode
    const canDelete = isAuthor || !designReviewMode

    return (
      <div className={`${isReply ? 'ml-8 mt-2' : 'mb-4'}`}>
        <Card className={`${comment.isResolved ? 'border-green-500/50 bg-green-500/10' : 'border-[var(--border)]'}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {/* User avatar */}
                {comment.author.avatar ? (
                  <img
                    src={comment.author.avatar}
                    alt={comment.author.name}
                    className="w-6 h-6 rounded-full"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[var(--gold)] text-[var(--dark)] flex items-center justify-center text-xs font-medium">
                    {comment.author.name.charAt(0).toUpperCase()}
                  </div>
                )}
                
                <div>
                  <div className="font-medium text-[var(--text)] text-sm">
                    {comment.author.name}
                    {isAuthor && <span className="ml-1 text-xs text-[var(--text-muted)]">(You)</span>}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {formatDate(comment.createdat)}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {comment.isResolved && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                    <Check className="w-3 h-3 mr-1" />
                    Resolved
                  </Badge>
                )}
                
                {!isReply && !designReviewMode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => resolveComment(comment.id)}
                    disabled={comment.isResolved}
                    className="text-green-400 hover:text-green-300 hover:bg-green-500/20"
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                )}

                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingComment(comment.id)
                      setEditText(comment.content)
                    }}
                    className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                )}

                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteComment(comment.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            {editingComment === comment.id ? (
              <div className="space-y-2">
                <Textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  placeholder="Edit your comment..."
                  className="min-h-[80px]"
                  ref={textareaRef}
                />
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={() => updateComment(comment.id)}
                    className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingComment(null)
                      setEditText('')
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-[var(--text)] whitespace-pre-wrap">
                {comment.content}
              </div>
            )}

            {/* Reply section */}
            {!isReply && (
              <div className="mt-3 pt-3 border-t border-[var(--border)]">
                {replyingTo === comment.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      className="min-h-[60px]"
                      ref={textareaRef}
                    />
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => addReply(comment.id)}
                        className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                      >
                        <Send className="w-3 h-3 mr-1" />
                        Reply
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReplyingTo(null)
                          setReplyText('')
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setReplyingTo(comment.id)
                      setTimeout(() => textareaRef.current?.focus(), 100)
                    }}
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    <Reply className="w-3 h-3 mr-1" />
                    Reply
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Render replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply />
            ))}
          </div>
        )}
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
            Sign in to comment
          </h3>
          <p className="text-[var(--text-muted)]">
            You need to be signed in to add comments and participate in discussions.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Design review mode indicator */}
      {designReviewMode && (
        <Card className="border-blue-500/50 bg-blue-500/10">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-blue-400" />
              <span className="text-blue-300 font-medium">
                Design Review Mode - You can only view and resolve comments
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add comment section */}
      {!designReviewMode && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <MessageSquare className="w-5 h-5 mr-2 text-[var(--gold)]" />
              {elementId ? 'Element Comments' : 'Project Comments'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={elementId ? "Add a comment about this element..." : "Add a comment about the project..."}
              className="min-h-[100px]"
              ref={textareaRef}
            />
            <div className="flex justify-between items-center">
              <div className="text-sm text-[var(--text-muted)]">
                <AtSign className="w-4 h-4 inline mr-1" />
                Use @ to mention team members
              </div>
              <Button
                onClick={addComment}
                disabled={!newComment.trim()}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              >
                <Send className="w-4 h-4 mr-2" />
                Post Comment
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-[var(--text-muted)] mt-2">Loading comments...</p>
          </div>
        ) : comments.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                No comments yet
              </h3>
              <p className="text-[var(--text-muted)]">
                {designReviewMode 
                  ? "There are no comments on this element yet."
                  : "Be the first to add a comment!"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))
        )}
      </div>
    </div>
  )
}

