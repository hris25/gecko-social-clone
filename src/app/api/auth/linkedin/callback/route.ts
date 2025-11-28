import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=${errorDescription || error}`
    )
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=missing_parameters`
    )
  }

  try {
    const cookieStore = await cookies()
    
    // Vérifier le state
    const storedState = cookieStore.get('linkedin_state')?.value

    if (!storedState || state !== storedState) {
      throw new Error('State mismatch - possible CSRF attack')
    }

    // Échanger le code contre un access token
    const tokenParams = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: process.env.LINKEDIN_CLIENT_ID!,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
      redirect_uri: process.env.LINKEDIN_REDIRECT_URI!,
    })

    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: tokenParams.toString(),
    })

    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      throw new Error(tokenData.error_description || tokenData.error)
    }

    const accessToken = tokenData.access_token

    // Récupérer les infos du profil (userinfo endpoint OpenID)
    const profileResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    const profileData = await profileResponse.json()

    if (profileData.error) {
      throw new Error(profileData.message || profileData.error)
    }

    // Sauvegarder dans Supabase
    const supabase = createClient(cookieStore)
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    // Vérifier si le compte existe déjà
    const { data: existingAccount } = await supabase
      .from('social_accounts')
      .select('id')
      .eq('user_id', user.id)
      .eq('platform', 'linkedin')
      .eq('platform_user_id', profileData.sub)
      .single()

    if (existingAccount) {
      // Mettre à jour le token
      await supabase
        .from('social_accounts')
        .update({
          access_token: accessToken,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingAccount.id)
    } else {
      // Calculer l'expiration (LinkedIn tokens expirent après 60 jours)
      const expiresAt = new Date()
      expiresAt.setSeconds(expiresAt.getSeconds() + (tokenData.expires_in || 5184000))

      // Créer un nouveau compte
      await supabase.from('social_accounts').insert({
        user_id: user.id,
        platform: 'linkedin',
        platform_user_id: profileData.sub,
        platform_username: profileData.name || profileData.email,
        access_token: accessToken,
        token_expires_at: expiresAt.toISOString(),
        is_active: true,
      })
    }

    // Nettoyer le cookie
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?success=linkedin`
    )
    
    response.cookies.delete('linkedin_state')

    return response

  } catch (error: any) {
    console.error('LinkedIn OAuth error:', error)
    
    // Nettoyer le cookie en cas d'erreur
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`
    )
    
    response.cookies.delete('linkedin_state')

    return response
  }
}