import { redirect } from 'next/navigation'

export default function LegacyAccountSettingsRedirect() {
  redirect('/settings/account')
}
