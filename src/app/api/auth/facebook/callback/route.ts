import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=${error}`)
  }

  if (!code) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=no_code`)
  }

  try {
    // Échanger le code contre un access token
    const tokenResponse = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${process.env.FACEBOOK_APP_ID}&client_secret=${process.env.FACEBOOK_APP_SECRET}&redirect_uri=${process.env.FACEBOOK_REDIRECT_URI}&code=${code}`
    )

    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      throw new Error(tokenData.error.message)
    }

    const accessToken = tokenData.access_token

    // Récupérer les infos du profil
    const profileResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=id,name,email&access_token=${accessToken}`
    )

    const profileData = await profileResponse.json()

    // Récupérer les pages gérées par l'utilisateur
    const pagesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`
    )

    const pagesData = await pagesResponse.json()

    // Sauvegarder dans Supabase
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    // Sauvegarder le compte principal
    await supabase.from('social_accounts').insert({
      user_id: user.id,
      platform: 'facebook',
      platform_user_id: profileData.id,
      platform_username: profileData.name,
      access_token: accessToken,
      is_active: true,
    })

    // Sauvegarder les pages Facebook (optionnel)
    if (pagesData.data && pagesData.data.length > 0) {
      for (const page of pagesData.data) {
        await supabase.from('social_accounts').insert({
          user_id: user.id,
          platform: 'facebook_page',
          platform_user_id: page.id,
          platform_username: page.name,
          access_token: page.access_token,
          is_active: true,
        })
      }
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?success=facebook`
    )

  } catch (error: any) {
    console.error('Facebook OAuth error:', error)
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`
    )
  }
}