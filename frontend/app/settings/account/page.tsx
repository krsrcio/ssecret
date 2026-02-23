'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import MainNav from '@/components/MainNav'
import { updateUserSettings } from '@/lib/api'
import shared from '../../shared.module.css'
import styles from '../settings.module.css'

export default function SettingsAccountPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pronouns, setPronouns] = useState('')
  const [bio, setBio] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!username.trim()) return

    setBusy(true)
    setStatus(null)
    setError(null)

    try {
      await updateUserSettings(username.trim(), {
        email: email.trim() || undefined,
        password: password || undefined,
        pronouns: pronouns.trim() || undefined,
        bio: bio.trim() || undefined,
      })
      setStatus('Settings updated successfully.')
      setPassword('')
    } catch {
      setError('Could not update settings. Check username or API status.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <MainNav />
      <main className={`${shared.container} ${styles.layout}`}>
        <aside className={`${shared.panel} ${styles.menu}`}>
          <Link href="/settings/profile">Profile</Link>
          <Link href="/settings/notification">Notifications</Link>
          <Link href="/settings/privacy">Privacy</Link>
          <Link href="/settings/account" className={styles.active}>
            Account
          </Link>
          <Link href="/settings">Overview</Link>
        </aside>

        <section className={shared.panel}>
          <h1 className={shared.title}>Account Settings</h1>
          <p className={shared.subtle}>Update account details (legacy PHP `setting-update.php` replacement).</p>

          <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
            <div className={styles.field}>
              <label htmlFor="username">Username (required)</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password">New Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="pronouns">Pronouns</label>
              <input
                id="pronouns"
                type="text"
                value={pronouns}
                onChange={(event) => setPronouns(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="bio">Bio</label>
              <textarea id="bio" value={bio} onChange={(event) => setBio(event.target.value)} />
            </div>

            <button type="submit" disabled={busy}>
              {busy ? 'Saving...' : 'Save Changes'}
            </button>

            {status ? <p className={styles.status}>{status}</p> : null}
            {error ? <p className={`${styles.status} ${styles.error}`}>{error}</p> : null}
          </form>

          <Link href="/settings" className={shared.backLink}>
            Go Back
          </Link>
        </section>
      </main>
    </>
  )
}
