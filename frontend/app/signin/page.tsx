'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'
import { loginUser } from '@/lib/api'
import styles from '../auth.module.css'

export default function SignInPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [registered, setRegistered] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setRegistered(params.get('registered') === '1')
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!username.trim() || !password) return

    setBusy(true)
    setError(null)

    try {
      const result = await loginUser({
        username: username.trim(),
        password,
      })
      localStorage.setItem('secret_active_user', result.user.username)
      router.push('/')
    } catch {
      setError('Sign in failed. Check your username/password or start the Django API.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className={styles.wrap}>
      <section className={styles.card}>
        <h1 className={styles.brand}>Secret</h1>
        <p className={styles.subtitle}>Welcome back</p>

        <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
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

          <button className={styles.submit} type="submit" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign In'}
          </button>

          {registered ? <p className={styles.status}>Account created. You can sign in now.</p> : null}
          {error ? <p className={`${styles.status} ${styles.error}`}>{error}</p> : null}
        </form>

        <p className={styles.switch}>
          Not registered? <Link href="/register">Create an account</Link>
        </p>
      </section>
    </main>
  )
}
