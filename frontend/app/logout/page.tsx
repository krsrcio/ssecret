import Link from 'next/link'
import styles from './page.module.css'

export default function LogoutPage() {
  return (
    <main className={styles.wrap}>
      <section className={styles.card}>
        <h1>Are you sure you want to log out of your account?</h1>
        <div className={styles.actions}>
          <Link href="/" className={styles.cancel}>
            Cancel
          </Link>
          <Link href="/signin" className={styles.logout}>
            Log Out
          </Link>
        </div>
      </section>
    </main>
  )
}
