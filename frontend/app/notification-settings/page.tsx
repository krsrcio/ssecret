import { redirect } from 'next/navigation'

export default function LegacyNotificationSettingsRedirect() {
  redirect('/settings/notification')
}
