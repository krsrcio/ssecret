'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ApiLegacyProfileResponse, fetchLegacyProfile } from '@/lib/api'
import styles from '../profiles.module.css'

type Props = {
  params: {
    handle: string
  }
}

export default function LegacyProfilePage({ params }: Props) {
  const [data, setData] = useState<ApiLegacyProfileResponse | null>(null)
  const [followed, setFollowed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchLegacyProfile(params.handle)
        setData(result)
        setFollowed(result.followed)
      } catch {
        setError('Profile not found.')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [params.handle])

  const baseHandle = params.handle.replace(/-followed$|-follow$/, '')
  const nextHref = followed ? `/${baseHandle}-follow` : `/${baseHandle}-followed`

  return (
    <main className={styles.wrap}>
      <section className={styles.card}>
        <Link href="/" className={styles.close} aria-label="Close profile">
          <i className="fa-solid fa-xmark" />
        </Link>

        {loading ? <p>Loading profile...</p> : null}
        {error ? <p>{error}</p> : null}

        {data ? (
          <>
            <img
              src={data.profile.avatar || '/img/tin.jpg'}
              alt={data.profile.display_name || data.profile.username}
              className={styles.profileImage}
            />
            <h1 className={styles.name}>{data.profile.display_name || data.profile.username}</h1>
            <p className={styles.pronouns}>{data.profile.pronouns || 'No pronouns set'}</p>

            <div className={styles.counts}>
              <div>
                <strong>{data.profile.following_count}</strong>
                <span>Following</span>
              </div>
              <div>
                <strong>{data.profile.followers_count}</strong>
                <span>Followers</span>
              </div>
            </div>

            <Link
              href={nextHref}
              className={`${styles.follow} ${followed ? styles.followed : ''}`}
            >
              {followed ? 'Following' : 'Follow'}
            </Link>

            <p className={styles.bio}>{data.profile.bio || 'No bio yet.'}</p>

            <div className={styles.tabs}>
              <button type="button">{data.profile.posts_count} Posts</button>
              <button type="button">Answers</button>
              <button type="button">Favorites</button>
            </div>
          </>
        ) : null}
      </section>
    </main>
  )
}
