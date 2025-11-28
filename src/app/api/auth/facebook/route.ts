import { NextResponse } from 'next/server'

export async function GET() {
  const appId = process.env.FACEBOOK_APP_ID
  const redirectUri = process.env.FACEBOOK_REDIRECT_URI

  if (!appId || !redirectUri) {
    return NextResponse.json({ error: 'Facebook OAuth not configured' }, { status: 500 })
  }

  // Permissions de base (pas besoin de validation Facebook)
  const scope = [
    'public_profile',
    'email',
  ].join(',')

  const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&response_type=code`

  return NextResponse.redirect(authUrl)
}