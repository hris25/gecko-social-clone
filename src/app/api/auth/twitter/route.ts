import { NextResponse } from 'next/server'
import crypto from 'crypto'

// Générer le code_verifier et code_challenge pour PKCE
function generatePKCE() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url')
  
  return { codeVerifier, codeChallenge }
}

export async function GET(request: Request) {
  const clientId = process.env.TWITTER_CLIENT_ID
  const redirectUri = process.env.TWITTER_REDIRECT_URI

  if (!clientId || !redirectUri) {
    return NextResponse.json({ error: 'Twitter OAuth not configured' }, { status: 500 })
  }

  // Générer PKCE
  const { codeVerifier, codeChallenge } = generatePKCE()
  
  // Générer un state pour la sécurité
  const state = crypto.randomBytes(16).toString('hex')

  // Permissions nécessaires (scopes)
  const scopes = [
    'tweet.read',
    'tweet.write',
    'users.read',
    'offline.access', // Pour avoir un refresh token
  ].join(' ')

  // Stocker le code_verifier et state (en production, utilise Redis ou une session)
  // Pour simplifier, on va les passer dans les cookies
  const response = NextResponse.redirect(
    `https://twitter.com/i/oauth2/authorize?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&state=${state}&code_challenge=${codeChallenge}&code_challenge_method=S256`
  )

  // Stocker temporairement dans les cookies (expire dans 10 minutes)
  response.cookies.set('twitter_code_verifier', codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 600, // 10 minutes
    sameSite: 'lax',
  })

  response.cookies.set('twitter_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 600,
    sameSite: 'lax',
  })

  return response
}