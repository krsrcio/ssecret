import Link from 'next/link'
import MainNav from '@/components/MainNav'
import shared from '../shared.module.css'
import styles from './settings.module.css'

const sections = [
  {
    title: 'Profile Settings',
    description: 'Update your personal information.',
    href: '/settings/profile',
  },
  {
    title: 'Notification Settings',
    description: 'Adjust your notification preferences.',
    href: '/settings/notification',
  },
  {
    title: 'Privacy Settings',
    description: 'Manage who can see your information.',
    href: '/settings/privacy',
  },
  {
    title: 'Account Settings',
    description: 'Change email/password and manage access.',
    href: '/settings/account',
  },
  {
    title: 'About',
    description: 'Read more about Secret and the team.',
    href: '/about',
  },
]

export default function SettingsPage() {
  return (
    <>
      <MainNav />
      <main className={`${shared.container} ${styles.layout}`}>
        <aside className={`${shared.panel} ${styles.menu}`}>
          <Link href="/settings/profile">Profile</Link>
          <Link href="/settings/notification">Notifications</Link>
          <Link href="/settings/privacy">Privacy</Link>
          <Link href="/settings/account">Account</Link>
          <Link href="/about">About</Link>
        </aside>

        <section className={shared.panel}>
          <h1 className={shared.title}>Settings</h1>
          <p className={shared.subtle}>Choose a settings area to update.</p>
          <div className={styles.sectionList}>
            {sections.map((section) => (
              <Link key={section.href} href={section.href} className={styles.sectionItem}>
                <h3>{section.title}</h3>
                <p>{section.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  )
}
