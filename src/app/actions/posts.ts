'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const content = formData.get('content') as string
  const scheduledAt = formData.get('scheduled_at') as string
  const platforms = formData.getAll('platforms') as string[]
  const mediaUrlsString = formData.get('media_urls') as string
  const mediaUrls = mediaUrlsString ? JSON.parse(mediaUrlsString) : []

  if (!content || content.trim().length === 0) {
    return { error: 'Le contenu est requis' }
  }

  if (platforms.length === 0) {
    return { error: 'Sélectionne au moins une plateforme' }
  }

  const postData = {
    user_id: user.id,
    content: content.trim(),
    platforms,
    media_urls: mediaUrls,
    status: scheduledAt ? 'scheduled' : 'draft',
    scheduled_at: scheduledAt || null,
  }

  const { error } = await supabase
    .from('posts')
    .insert(postData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function deletePost(postId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  // Récupérer les URLs des médias avant suppression
  const { data: post } = await supabase
    .from('posts')
    .select('media_urls')
    .eq('id', postId)
    .eq('user_id', user.id)
    .single()

  if (post?.media_urls && post.media_urls.length > 0) {
    // Supprimer les médias du storage
    for (const url of post.media_urls) {
      try {
        // Extraire le chemin du fichier depuis l'URL
        const urlParts = url.split('/post-media/')
        if (urlParts.length > 1) {
          const filePath = urlParts[1]
          await supabase.storage
            .from('post-media')
            .remove([filePath])
        }
      } catch (error) {
        console.error('Erreur suppression média:', error)
      }
    }
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function updatePost(postId: string, formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Non authentifié' }
  }

  const content = formData.get('content') as string
  const scheduledAt = formData.get('scheduled_at') as string
  const platforms = formData.getAll('platforms') as string[]
  const mediaUrlsString = formData.get('media_urls') as string
  const mediaUrls = mediaUrlsString ? JSON.parse(mediaUrlsString) : []

  const { error } = await supabase
    .from('posts')
    .update({
      content: content.trim(),
      platforms,
      media_urls: mediaUrls,
      scheduled_at: scheduledAt || null,
      status: scheduledAt ? 'scheduled' : 'draft',
      updated_at: new Date().toISOString(),
    })
    .eq('id', postId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}