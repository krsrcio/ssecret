'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { registerUser } from '@/lib/api'
import styles from '../auth.module.css'

export default function RegisterPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [pronouns, setPronouns] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!username.trim() || !email.trim() || !password) return
    if (password !== confirmPassword) {
      setError('Password and confirm password must match.')
      return
    }

    setBusy(true)
    setError(null)

    try {
      await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
        pronouns: pronouns.trim(),
      })
      router.push('/signin?registered=1')
    } catch {
      setError('Sign up failed. Username/email may already exist, or API is offline.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className={styles.wrap}>
      <section className={styles.card}>
        <h1 className={styles.brand}>Secret</h1>
        <p className={styles.subtitle}>Create your account</p>

        <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
          <div className={styles.field}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="pronouns">Pronouns (optional)</label>
            <input
              id="pronouns"
              type="text"
              value={pronouns}
              onChange={(event) => setPronouns(event.target.value)}
              placeholder="she/her"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Password</label>
            <div className={styles.inputWrap}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </div>

          <button className={styles.submit} type="submit" disabled={busy}>
            {busy ? 'Signing up...' : 'Sign Up'}
          </button>

          {error ? <p className={`${styles.status} ${styles.error}`}>{error}</p> : null}
        </form>

        <p className={styles.switch}>
          Already have an account? <Link href="/signin">Log in</Link>
        </p>
      </section>
    </main>
  )
}
