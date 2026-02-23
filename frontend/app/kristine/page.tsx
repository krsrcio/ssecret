'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ApiUser, fetchUser } from '@/lib/api'
import styles from '../profiles.module.css'

export default function KristinePage() {
  const [profile, setProfile] = useState<ApiUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchUser('kristine')
        setProfile(data)
      } catch {
        setError('Profile not found.')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  return (
    <main className={styles.wrap}>
      <section className={styles.card}>
        <Link href="/" className={styles.close} aria-label="Close profile">
          <i className="fa-solid fa-xmark" />
        </Link>

        {loading ? <p>Loading profile...</p> : null}
        {error ? <p>{error}</p> : null}

        {profile ? (
          <>
            <img src={profile.avatar || '/img/tin.jpg'} alt={profile.display_name || profile.username} className={styles.profileImage} />
            <h1 className={styles.name}>{profile.display_name || profile.username}</h1>
            <p className={styles.pronouns}>{profile.pronouns || 'No pronouns set'}</p>

            <div className={styles.counts}>
              <div>
                <strong>{profile.following_count}</strong>
                <span>Following</span>
              </div>
              <div>
                <strong>{profile.followers_count}</strong>
                <span>Followers</span>
              </div>
            </div>

            <p className={styles.bio}>{profile.bio || 'No bio yet.'}</p>

            <div className={styles.tabs}>
              <button type="button">{profile.posts_count} Posts</button>
              <button type="button">Answers</button>
              <button type="button">Favorites</button>
            </div>
          </>
        ) : null}
      </section>
    </main>
  )
}
