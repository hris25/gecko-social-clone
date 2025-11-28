'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export async function updateProfile(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const fullName = formData.get('full_name') as string
  const avatarUrl = formData.get('avatar_url') as string

  // Mettre à jour dans auth.users metadata
  const { error: authError } = await supabase.auth.updateUser({
    data: {
      full_name: fullName,
      avatar_url: avatarUrl,
    }
  })

  if (authError) {
    return { error: authError.message }
  }

  // Mettre à jour dans la table users
  const { error: dbError } = await supabase
    .from('users')
    .update({
      full_name: fullName,
      avatar_url: avatarUrl,
    })
    .eq('id', user.id)

  if (dbError) {
    return { error: dbError.message }
  }

  revalidatePath('/dashboard/settings')
  return { success: true, message: 'Profil mis à jour avec succès' }
}

export async function updateEmail(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const newEmail = formData.get('email') as string

  const { error } = await supabase.auth.updateUser({
    email: newEmail
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true, message: 'Un email de confirmation a été envoyé à ta nouvelle adresse' }
}

export async function updatePassword(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const newPassword = formData.get('new_password') as string
  const confirmPassword = formData.get('confirm_password') as string

  if (newPassword !== confirmPassword) {
    return { error: 'Les mots de passe ne correspondent pas' }
  }

  if (newPassword.length < 6) {
    return { error: 'Le mot de passe doit contenir au moins 6 caractères' }
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true, message: 'Mot de passe modifié avec succès' }
}

export async function deleteAccount() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  // Supprimer tous les posts de l'utilisateur
  await supabase
    .from('posts')
    .delete()
    .eq('user_id', user.id)

  // Supprimer tous les comptes sociaux
  await supabase
    .from('social_accounts')
    .delete()
    .eq('user_id', user.id)

  // Supprimer l'entrée dans users
  await supabase
    .from('users')
    .delete()
    .eq('id', user.id)

  // Note: Pour vraiment supprimer le compte auth, il faut utiliser l'API admin
  // Pour la démo, on se déconnecte juste
  await supabase.auth.signOut()

  return { success: true }
}