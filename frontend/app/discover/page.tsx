'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import MainNav from '@/components/MainNav'
import { ApiDiscoverData, fetchDiscover } from '@/lib/api'
import shared from '../shared.module.css'
import styles from './page.module.css'

function profileLink(username: string): string {
  return username === 'kristine' ? '/kristine' : `/${username}-follow`
}

export default function DiscoverPage() {
  const [data, setData] = useState<ApiDiscoverData>({ trends: [], suggestions: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchDiscover()
        setData(result)
      } catch {
        setError('Unable to load discover data.')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  return (
    <>
      <MainNav active="discover" />
      <main className={`${shared.container} ${styles.layout}`}>
        <section className={shared.panel}>
          <h1 className={shared.title}>Discover</h1>

          {loading ? <p className={shared.subtle}>Loading trends...</p> : null}
          {error ? <p className={shared.subtle}>{error}</p> : null}
          {!loading && !error && data.trends.length === 0 ? (
            <p className={shared.subtle}>No trending topics yet.</p>
          ) : null}

          <div className={styles.trendGrid}>
            {data.trends.map((trend) => (
              <article key={trend.tag} className={styles.trendItem}>
                <h3>{trend.tag}</h3>
                <p>{trend.posts} posts</p>
              </article>
            ))}
          </div>
        </section>

        <aside className={shared.panel}>
          <h2 className={shared.title}>Who to follow</h2>
          {!loading && data.suggestions.length === 0 ? (
            <p className={shared.subtle}>No user suggestions available.</p>
          ) : null}
          <div className={styles.suggestionList}>
            {data.suggestions.map((person) => (
              <div key={person.id} className={styles.suggestionItem}>
                <img src={person.avatar || '/img/tin.jpg'} alt={person.display_name || person.username} />
                <div>
                  <Link href={profileLink(person.username)}>{person.display_name || person.username}</Link>
                  <p>{person.posts_count} posts</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </main>
    </>
  )
}
