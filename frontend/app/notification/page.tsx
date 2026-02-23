'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import MainNav from '@/components/MainNav'
import { ApiNotification, ApiUserSummary, fetchNotifications, fetchUsers } from '@/lib/api'
import shared from '../shared.module.css'
import styles from './page.module.css'

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString()
}

function profileLink(username: string): string {
  return username === 'kristine' ? '/kristine' : `/${username}-follow`
}

export default function NotificationPage() {
  const [notifications, setNotifications] = useState<ApiNotification[]>([])
  const [users, setUsers] = useState<ApiUserSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const username = localStorage.getItem('secret_active_user') ?? ''

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [notificationsData, usersData] = await Promise.all([
          fetchNotifications(username || undefined),
          fetchUsers(12),
        ])
        setNotifications(notificationsData)
        setUsers(usersData)
      } catch {
        setError('Unable to load notifications.')
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [])

  const newFollowers = useMemo(() => users.slice(0, 7), [users])

  return (
    <>
      <MainNav active="notification" />
      <main className={`${shared.container} ${styles.layout}`}>
        <section className={shared.panel}>
          <div className={styles.headingRow}>
            <h1 className={shared.title}>Notifications</h1>
          </div>

          {loading ? <p className={shared.subtle}>Loading notifications...</p> : null}
          {error ? <p className={shared.subtle}>{error}</p> : null}
          {!loading && !error && notifications.length === 0 ? (
            <p className={shared.subtle}>No notifications yet.</p>
          ) : null}

          <div className={styles.notifications}>
            {notifications.map((notification) => (
              <article key={notification.id} className={styles.notificationItem}>
                <img src={notification.avatar || '/img/tin.jpg'} alt={notification.name} />
                <div>
                  <Link href={notification.link || profileLink(notification.username)}>
                    {notification.name}
                  </Link>
                  <p>{notification.message}</p>
                  <p>{formatDate(notification.created_at)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className={shared.panel}>
          <h2 className={shared.title}>People</h2>
          <div className={styles.followerList}>
            {newFollowers.map((follower) => (
              <div key={follower.id} className={styles.followerItem}>
                <img src={follower.avatar || '/img/tin.jpg'} alt={follower.display_name || follower.username} />
                <div>
                  <Link href={profileLink(follower.username)}>
                    {follower.display_name || follower.username}
                  </Link>
                  <p>{follower.posts_count} posts</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </main>
    </>
  )
}
