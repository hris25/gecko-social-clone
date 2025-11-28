'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createServerActionClient } from '@supabase/auth-helpers-nextjs'

export async function deleteSocialAccount(accountId: string) {
  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const { error } = await supabase
    .from('social_accounts')
    .delete()
    .eq('id', accountId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/accounts')
  return { success: true }
}

export async function toggleAccountStatus(accountId: string, isActive: boolean) {
  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const { error } = await supabase
    .from('social_accounts')
    .update({ 
      is_active: isActive,
      updated_at: new Date().toISOString()
    })
    .eq('id', accountId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/accounts')
  return { success: true }
}

export async function connectSocialAccount(formData: FormData) {
  const cookieStore = cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore })
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const platform = formData.get('platform') as string
  const username = formData.get('username') as string
  const accessToken = formData.get('access_token') as string

  if (!platform || !username || !accessToken) {
    return { error: 'Tous les champs sont requis' }
  }

  // Vérifier si le compte existe déjà
  const { data: existing } = await supabase
    .from('social_accounts')
    .select('id')
    .eq('user_id', user.id)
    .eq('platform', platform)
    .eq('platform_username', username)
    .single()

  if (existing) {
    return { error: 'Ce compte est déjà connecté' }
  }

  const { error } = await supabase
    .from('social_accounts')
    .insert({
      user_id: user.id,
      platform,
      platform_username: username,
      platform_user_id: username, // Dans un vrai cas, ce serait l'ID de l'API
      access_token: accessToken,
      is_active: true,
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/accounts')
  return { success: true }
}