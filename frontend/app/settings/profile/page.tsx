import Link from 'next/link'
import MainNav from '@/components/MainNav'
import shared from '../../shared.module.css'
import styles from '../settings.module.css'

const items = ['Change Name', 'Email Address', 'Change Username', 'Contact Information']

export default function SettingsProfilePage() {
  return (
    <>
      <MainNav />
      <main className={`${shared.container} ${styles.layout}`}>
        <aside className={`${shared.panel} ${styles.menu}`}>
          <Link href="/settings/profile" className={styles.active}>
            Profile
          </Link>
          <Link href="/settings/notification">Notifications</Link>
          <Link href="/settings/privacy">Privacy</Link>
          <Link href="/settings/account">Account</Link>
          <Link href="/settings">Overview</Link>
        </aside>

        <section className={shared.panel}>
          <h1 className={shared.title}>Profile Settings</h1>
          <div className={shared.items}>
            {items.map((item) => (
              <div key={item} className={shared.item}>
                {item}
              </div>
            ))}
          </div>
          <Link href="/settings" className={shared.backLink}>
            Go Back
          </Link>
        </section>
      </main>
    </>
  )
}
