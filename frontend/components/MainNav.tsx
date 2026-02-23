import Link from 'next/link'
import styles from './MainNav.module.css'

type Props = {
  active?: 'home' | 'discover' | 'notification'
}

export default function MainNav({ active }: Props) {
  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <Link href="/" className={styles.logoLink} aria-label="Secret home">
          <img src="/img/final logo.png" alt="Secret" className={styles.logo} />
        </Link>

        <div className={styles.searchBox}>
          <input type="text" placeholder="Search" aria-label="Search" />
        </div>

        <div className={styles.links}>
          <Link href="/" className={active === 'home' ? styles.active : ''}>
            Home
          </Link>
          <Link href="/discover" className={active === 'discover' ? styles.active : ''}>
            Discover
          </Link>
          <Link href="/notification" className={active === 'notification' ? styles.active : ''}>
            Notifications
          </Link>
        </div>

        <div className={styles.actions}>
          <Link href="/settings" className={styles.actionButton}>
            Settings
          </Link>
          <Link href="/logout" className={`${styles.actionButton} ${styles.danger}`}>
            Log Out
          </Link>
        </div>
      </nav>
    </header>
  )
}
