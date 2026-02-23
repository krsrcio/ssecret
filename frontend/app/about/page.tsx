'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ApiUserSummary, fetchUsers } from '@/lib/api'
import shared from '../shared.module.css'
import styles from './page.module.css'

function profileLink(username: string): string {
  return username === 'kristine' ? '/kristine' : `/${username}-follow`
}

export default function AboutPage() {
  const [users, setUsers] = useState<ApiUserSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchUsers(20)
        setUsers(result)
      } catch {
        setError('Unable to load community members.')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  return (
    <main className={shared.container}>
      <section className={`${shared.panel} ${styles.aboutPanel}`}>
        <Link href="/" className={styles.close} aria-label="Close about page">
          <i className="fa-solid fa-xmark" />
        </Link>
        <h1 className={shared.title}>Secret</h1>
        <p className={shared.subtle}>
          Secret is a dynamic social platform where real users publish posts, comment, and discover
          active community members through live API data.
        </p>

        <h2>Community Members</h2>
        {loading ? <p className={shared.subtle}>Loading members...</p> : null}
        {error ? <p className={shared.subtle}>{error}</p> : null}

        <div className={styles.members}>
          {users.map((user) => (
            <article key={user.id} className={styles.member}>
              <img src={user.avatar || '/img/tin.jpg'} alt={user.display_name || user.username} />
              <div>
                <Link href={profileLink(user.username)}>
                  <h3>{user.display_name || user.username}</h3>
                </Link>
                <p>{user.posts_count} posts</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
