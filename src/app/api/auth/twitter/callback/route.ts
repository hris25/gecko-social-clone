import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=${error}`
    )
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=missing_parameters`
    )
  }

  try {
    const cookieStore = await cookies()
    
    // Récupérer le code_verifier et state stockés
    const storedCodeVerifier = cookieStore.get('twitter_code_verifier')?.value
    const storedState = cookieStore.get('twitter_state')?.value

    if (!storedCodeVerifier || !storedState) {
      throw new Error('Missing PKCE verifier or state')
    }

    if (state !== storedState) {
      throw new Error('State mismatch - possible CSRF attack')
    }

    // Échanger le code contre un access token
    const tokenParams = new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      client_id: process.env.TWITTER_CLIENT_ID!,
      redirect_uri: process.env.TWITTER_REDIRECT_URI!,
      code_verifier: storedCodeVerifier,
    })

    // Créer l'en-tête d'authentification Basic
    const credentials = Buffer.from(
      `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
    ).toString('base64')

    const tokenResponse = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: tokenParams.toString(),
    })

    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      throw new Error(tokenData.error_description || tokenData.error)
    }

    const accessToken = tokenData.access_token
    const refreshToken = tokenData.refresh_token

    // Récupérer les infos du profil
    const profileResponse = await fetch('https://api.twitter.com/2/users/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    const profileData = await profileResponse.json()

    if (profileData.errors) {
      throw new Error(profileData.errors[0].message)
    }

    const userData = profileData.data

    // Sauvegarder dans Supabase
    const supabase = createClient(cookieStore)
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    // Calculer l'expiration du token (généralement 2 heures)
    const expiresAt = new Date()
    expiresAt.setSeconds(expiresAt.getSeconds() + (tokenData.expires_in || 7200))

    await supabase.from('social_accounts').insert({
      user_id: user.id,
      platform: 'twitter',
      platform_user_id: userData.id,
      platform_username: userData.username,
      access_token: accessToken,
      refresh_token: refreshToken,
      token_expires_at: expiresAt.toISOString(),
      is_active: true,
    })

    // Nettoyer les cookies
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?success=twitter`
    )
    
    response.cookies.delete('twitter_code_verifier')
    response.cookies.delete('twitter_state')

    return response

  } catch (error: any) {
    console.error('Twitter OAuth error:', error)
    
    // Nettoyer les cookies en cas d'erreur
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`
    )
    
    response.cookies.delete('twitter_code_verifier')
    response.cookies.delete('twitter_state')

    return response
  }
}