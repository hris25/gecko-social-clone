import { NextResponse } from 'next/server'
import crypto from 'crypto'

export async function GET() {
  const clientId = process.env.LINKEDIN_CLIENT_ID
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI

  if (!clientId || !redirectUri) {
    return NextResponse.json({ error: 'LinkedIn OAuth not configured' }, { status: 500 })
  }

  // Générer un state pour la sécurité
  const state = crypto.randomBytes(16).toString('hex')

  // Scopes nécessaires
  const scope = [
    'openid',              // Pour l'authentification
    'profile',             // Profil de base
    'email',               // Email
    'w_member_social',     // Publier du contenu
  ].join(' ')

  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${encodeURIComponent(scope)}`

  // Stocker le state dans les cookies
  const response = NextResponse.redirect(authUrl)
  
  response.cookies.set('linkedin_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 600, // 10 minutes
    sameSite: 'lax',
  })

  return response
}