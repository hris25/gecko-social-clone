export async function refreshTwitterToken(refreshToken: string) {
    try {
      const tokenParams = new URLSearchParams({
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
        client_id: process.env.TWITTER_CLIENT_ID!,
      })
  
      const credentials = Buffer.from(
        `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
      ).toString('base64')
  
      const response = await fetch('https://api.twitter.com/2/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${credentials}`,
        },
        body: tokenParams.toString(),
      })
  
      const data = await response.json()
  
      if (data.error) {
        throw new Error(data.error_description || data.error)
      }
  
      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_in: data.expires_in,
      }
    } catch (error) {
      console.error('Error refreshing Twitter token:', error)
      throw error
    }
  }