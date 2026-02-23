'use client'

import { useEffect, useState } from 'react'
import { ApiComment, fetchRecentComments } from '@/lib/api'
import shared from '../shared.module.css'
import styles from './page.module.css'

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString()
}

export default function AnswerPage() {
  const [comments, setComments] = useState<ApiComment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchRecentComments(25)
        setComments(data)
      } catch {
        setError('Unable to load recent comments.')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  return (
    <main className={shared.container}>
      <section className={`${shared.panel} ${styles.list}`}>
        {loading ? <p className={shared.subtle}>Loading comments...</p> : null}
        {error ? <p className={shared.subtle}>{error}</p> : null}
        {!loading && !error && comments.length === 0 ? (
          <p className={shared.subtle}>No comments yet.</p>
        ) : null}

        {comments.map((comment) => (
          <article key={comment.id} className={styles.comment}>
            <img src={comment.author_image || '/img/tin.jpg'} alt={comment.author_name} />
            <div>
              <strong>{comment.author_name}</strong>
              <small>{formatDate(comment.created_at)}</small>
              <p>{comment.content}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
