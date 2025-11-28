import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import ProfileSettings from '@/components/settings/ProfileSettings'
import SecuritySettings from '@/components/settings/SecuritySettings'
import DangerZone from '@/components/settings/DangerZone'
import { Settings } from 'lucide-react'

export default async function SettingsPage() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Récupérer les infos complètes de l'utilisateur
  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  const userInfo = {
    email: user.email || '',
    full_name: userData?.full_name || user.user_metadata?.full_name || '',
    avatar_url: userData?.avatar_url || user.user_metadata?.avatar_url || '',
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Settings className="text-indigo-600" size={32} />
          <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
        </div>
        <p className="text-gray-600">Gère ton compte et tes préférences</p>
      </div>

      {/* Settings sections */}
      <div className="space-y-6">
        <ProfileSettings user={userInfo} />
        <SecuritySettings currentEmail={userInfo.email} />
        <DangerZone />
      </div>
    </div>
  )
}