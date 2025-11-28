import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import AccountsPageClient from './AccountsPageClient'

export default async function AccountsPage() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  const { data: accounts } = await supabase
    .from('social_accounts')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  return (
    <AccountsPageClient accounts={accounts || []} />
  )
}