import { redirect } from 'next/navigation'

export default function LegacyPrivacySettingsRedirect() {
  redirect('/settings/privacy')
}
