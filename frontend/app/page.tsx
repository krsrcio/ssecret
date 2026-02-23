'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import MainNav from '@/components/MainNav'
import { ApiPost, ApiUser, createComment, createPost, fetchPosts, fetchUser } from '@/lib/api'
import styles from './page.module.css'

function toLocalTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown time'
  return date.toLocaleString()
}

function userLink(username: string): string {
  return username === 'kristine' ? '/kristine' : `/${username}-follow`
}

export default function FeedPage() {
  const [posts, setPosts] = useState<ApiPost[]>([])
  const [currentUser, setCurrentUser] = useState<ApiUser | null>(null)
  const [activeUsername, setActiveUsername] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newPostText, setNewPostText] = useState('')
  const [submittingPost, setSubmittingPost] = useState(false)
  const [expanded, setExpanded] = useState<Record<number, boolean>>({})
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({})
  const [submittingComment, setSubmittingComment] = useState<Record<number, boolean>>({})

  useEffect(() => {
    const username = localStorage.getItem('secret_active_user') ?? ''
    setActiveUsername(username)

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [apiPosts, user] = await Promise.all([
          fetchPosts(),
          username ? fetchUser(username).catch(() => null) : Promise.resolve(null),
        ])
        setPosts(apiPosts)
        setCurrentUser(user)
      } catch {
        setError('Unable to load posts. Please make sure the backend API is running.')
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [])

  const orderedPosts = useMemo(
    () =>
      [...posts].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [posts],
  )

  const handleCreatePost = async () => {
    const content = newPostText.trim()
    if (!content || submittingPost) return
    if (!activeUsername) {
      setError('Please sign in before creating a post.')
      return
    }

    setSubmittingPost(true)
    setError(null)

    try {
      const created = await createPost({
        content,
        author_username: activeUsername,
      })
      setPosts((prev) => [created, ...prev])
      setNewPostText('')
    } catch {
      setError('Failed to create post.')
    } finally {
      setSubmittingPost(false)
    }
  }

  const handleCreateComment = async (postId: number) => {
    const content = (commentInputs[postId] ?? '').trim()
    if (!content || submittingComment[postId]) return
    if (!activeUsername) {
      setError('Please sign in before commenting.')
      return
    }

    setSubmittingComment((prev) => ({ ...prev, [postId]: true }))
    setError(null)

    try {
      const created = await createComment(postId, {
        content,
        author_username: activeUsername,
      })
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [...post.comments, created],
              }
            : post,
        ),
      )
    } catch {
      setError('Failed to create comment.')
    } finally {
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }))
      setSubmittingComment((prev) => ({ ...prev, [postId]: false }))
    }
  }

  return (
    <>
      <MainNav active="home" />

      <main className={styles.main}>
        <aside className={styles.sidebar}>
          <Link href={currentUser ? userLink(currentUser.username) : '/signin'} className={styles.ownerCard}>
            <img src={currentUser?.avatar || '/img/tin.jpg'} alt={currentUser?.display_name || 'Profile'} />
            <div>
              <h2>{currentUser?.display_name || 'Guest User'}</h2>
              <p>{currentUser?.pronouns || 'Sign in to personalize your feed'}</p>
            </div>
          </Link>

          <div className={styles.stats}>
            <div>
              <strong>{currentUser?.posts_count ?? 0}</strong>
              <span>Posts</span>
            </div>
            <div>
              <strong>{posts.reduce((count, post) => count + post.comments.length, 0)}</strong>
              <span>Comments</span>
            </div>
            <div>
              <strong>{currentUser?.followers_count ?? 0}</strong>
              <span>Followers</span>
            </div>
          </div>
        </aside>

        <section className={styles.feed}>
          <div className={styles.composer}>
            <h1>Secret Feed</h1>
            <textarea
              placeholder="What's on your mind?"
              value={newPostText}
              onChange={(event) => setNewPostText(event.target.value)}
              disabled={!activeUsername}
            />
            <button type="button" onClick={handleCreatePost} disabled={submittingPost || !activeUsername}>
              {submittingPost ? 'Posting...' : 'Post'}
            </button>
            {!activeUsername ? <p className={styles.status}>Sign in to post and comment.</p> : null}
            {error ? <p className={styles.status}>{error}</p> : null}
          </div>

          {loading ? <p className={styles.status}>Loading posts...</p> : null}
          {!loading && orderedPosts.length === 0 ? (
            <p className={styles.status}>No posts yet. Be the first to post.</p>
          ) : null}

          {orderedPosts.map((post) => {
            const open = expanded[post.id] ?? false
            const postComments = [...post.comments].sort(
              (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
            )

            return (
              <article key={post.id} className={styles.postCard}>
                <div className={styles.postHead}>
                  <img src={post.author_image || '/img/tin.jpg'} alt={post.author_name} />
                  <div>
                    {post.author_username ? (
                      <Link href={userLink(post.author_username)}>
                        <h3>{post.author_name}</h3>
                      </Link>
                    ) : (
                      <h3>{post.author_name}</h3>
                    )}
                    <p>{toLocalTime(post.created_at)}</p>
                  </div>
                </div>

                <p className={styles.content}>{post.content}</p>

                <button
                  type="button"
                  className={styles.commentToggle}
                  onClick={() =>
                    setExpanded((prev) => ({
                      ...prev,
                      [post.id]: !prev[post.id],
                    }))
                  }
                >
                  {open ? 'Hide Comments' : `Responses & Comments (${post.comments.length})`}
                </button>

                {open ? (
                  <div className={styles.comments}>
                    {postComments.length === 0 ? (
                      <p className={styles.empty}>No comments yet.</p>
                    ) : (
                      postComments.map((comment) => (
                        <div key={comment.id} className={styles.comment}>
                          <img src={comment.author_image || '/img/tin.jpg'} alt={comment.author_name} />
                          <div>
                            <strong>{comment.author_name}</strong>
                            <span>{toLocalTime(comment.created_at)}</span>
                            <p>{comment.content}</p>
                          </div>
                        </div>
                      ))
                    )}

                    <div className={styles.commentComposer}>
                      <input
                        type="text"
                        placeholder="Write a comment"
                        value={commentInputs[post.id] ?? ''}
                        onChange={(event) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [post.id]: event.target.value,
                          }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            void handleCreateComment(post.id)
                          }
                        }}
                        disabled={!activeUsername}
                      />
                      <button
                        type="button"
                        onClick={() => void handleCreateComment(post.id)}
                        disabled={submittingComment[post.id] || !activeUsername}
                      >
                        {submittingComment[post.id] ? '...' : 'Send'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            )
          })}
        </section>
      </main>
    </>
  )
}
