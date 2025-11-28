import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    // Vérifier le secret
    const authHeader = request.headers.get('authorization')
    const expectedSecret = process.env.CRON_SECRET
    
    console.log('🔐 Auth header:', authHeader)
    console.log('🔑 Expected secret:', expectedSecret)
    
    if (!expectedSecret) {
      console.error('❌ CRON_SECRET not configured')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    if (authHeader !== `Bearer ${expectedSecret}`) {
      console.error('❌ Unauthorized - Invalid token')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('✅ Authorization successful')

    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Récupérer les posts marqués comme "publishing"
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*')
      .eq('status', 'publishing')
      .limit(10)

    if (error) {
      console.error('❌ Database error:', error)
      throw error
    }

    console.log(`📝 Found ${posts?.length || 0} posts to publish`)

    if (!posts || posts.length === 0) {
      return NextResponse.json({ message: 'No posts to publish', published: 0 })
    }

    let publishedCount = 0

    // Traiter chaque post
    for (const post of posts) {
      try {
        console.log(`📤 Publishing post ${post.id}...`)
        
        // Récupérer les comptes sociaux actifs pour cet utilisateur
        const { data: accounts } = await supabase
          .from('social_accounts')
          .select('*')
          .eq('user_id', post.user_id)
          .eq('is_active', true)
        
        // Créer une map des comptes par plateforme
        const accountsByPlatform = new Map(
          accounts?.map(acc => [acc.platform, acc]) || []
        )
        
        // Publier sur chaque plateforme
        const publishResults = await Promise.all(
          post.platforms.map((platform: string) => 
            publishToSocialMedia(post, platform, accountsByPlatform.get(platform))
          )
        )

        const allSuccess = publishResults.every(r => r.success)

        // Mettre à jour le statut du post
        await supabase
          .from('posts')
          .update({
            status: allSuccess ? 'published' : 'failed',
            published_at: allSuccess ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', post.id)

        // Logger les résultats
        for (const result of publishResults) {
          await supabase
            .from('publication_logs')
            .insert({
              post_id: post.id,
              platform: result.platform,
              status: result.success ? 'success' : 'failed',
              error_message: result.error || null,
            })
        }

        if (allSuccess) {
          publishedCount++
          console.log(`✅ Post ${post.id} published successfully`)
        } else {
          console.log(`⚠️ Post ${post.id} published with errors`)
        }

      } catch (error) {
        console.error(`❌ Error publishing post ${post.id}:`, error)
        
        // Marquer comme échoué
        await supabase
          .from('posts')
          .update({
            status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('id', post.id)
      }
    }

    return NextResponse.json({ 
      success: true, 
      published: publishedCount,
      total: posts.length 
    })

  } catch (error) {
    console.error('❌ Publication error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    )
  }
}

// Fonction pour publier sur les réseaux sociaux
async function publishToSocialMedia(
  post: any, 
  platform: string,
  account?: any
): Promise<{ platform: string; success: boolean; error?: string }> {
  
  try {
    console.log(`  📤 Publishing to ${platform}:`, post.content.substring(0, 50))

    // Publication réelle sur Twitter
    if (platform === 'twitter' && account) {
      try {
        const tweetResponse = await fetch('https://api.twitter.com/2/tweets', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${account.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: post.content,
          }),
        })

        const tweetData = await tweetResponse.json()

        if (tweetData.errors || tweetData.error) {
          throw new Error(tweetData.errors?.[0]?.message || tweetData.error || 'Twitter API error')
        }

        console.log(`  ✅ Tweet published: ${tweetData.data?.id}`)
        return { platform, success: true }
      } catch (error: any) {
        console.log(`  ❌ Twitter error:`, error.message)
        return { platform, success: false, error: error.message }
      }
    }

    // Publication réelle sur LinkedIn
    if (platform === 'linkedin' && account) {
      try {
        const linkedinResponse = await fetch('https://api.linkedin.com/v2/ugcPosts', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${account.access_token}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0',
          },
          body: JSON.stringify({
            author: `urn:li:person:${account.platform_user_id}`,
            lifecycleState: 'PUBLISHED',
            specificContent: {
              'com.linkedin.ugc.ShareContent': {
                shareCommentary: {
                  text: post.content,
                },
                shareMediaCategory: 'NONE',
              },
            },
            visibility: {
              'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
            },
          }),
        })

        if (!linkedinResponse.ok) {
          const errorData = await linkedinResponse.json()
          throw new Error(errorData.message || `LinkedIn API error: ${linkedinResponse.status}`)
        }

        const linkedinData = await linkedinResponse.json()
        console.log(`  ✅ LinkedIn post published`)
        return { platform, success: true }
      } catch (error: any) {
        console.log(`  ❌ LinkedIn error:`, error.message)
        return { platform, success: false, error: error.message }
      }
    }

    // Publication réelle sur Facebook
    if (platform === 'facebook' && account) {
      try {
        const fbResponse = await fetch(
          `https://graph.facebook.com/v18.0/me/feed`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: post.content,
              access_token: account.access_token,
            }),
          }
        )

        const fbData = await fbResponse.json()

        if (fbData.error) {
          throw new Error(fbData.error.message || 'Facebook API error')
        }

        console.log(`  ✅ Facebook post published: ${fbData.id}`)
        return { platform, success: true }
      } catch (error: any) {
        console.log(`  ❌ Facebook error:`, error.message)
        return { platform, success: false, error: error.message }
      }
    }

    // Publication sur une page Facebook
    if (platform === 'facebook_page' && account) {
      try {
        const fbResponse = await fetch(
          `https://graph.facebook.com/v18.0/${account.platform_user_id}/feed`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: post.content,
              access_token: account.access_token,
            }),
          }
        )

        const fbData = await fbResponse.json()

        if (fbData.error) {
          throw new Error(fbData.error.message || 'Facebook Page API error')
        }

        console.log(`  ✅ Facebook page post published: ${fbData.id}`)
        return { platform, success: true }
      } catch (error: any) {
        console.log(`  ❌ Facebook page error:`, error.message)
        return { platform, success: false, error: error.message }
      }
    }

    // Simulation pour les autres plateformes (Instagram, YouTube, etc.)
    console.log(`  ⚠️ Simulating publication for ${platform} (no account or not implemented)`)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Simuler un taux de succès de 90%
    const success = Math.random() > 0.1

    if (!success) {
      throw new Error(`${platform} API simulation: Rate limit exceeded`)
    }

    console.log(`  ✅ ${platform} simulation successful`)
    return { platform, success: true }

  } catch (error: any) {
    console.error(`  ❌ Error publishing to ${platform}:`, error.message)
    return { 
      platform, 
      success: false, 
      error: error.message || 'Unknown error' 
    }
  }
}

// GET pour vérifier que l'endpoint fonctionne
export async function GET() {
  return NextResponse.json({ 
    message: 'Publication endpoint active',
    cronSecretConfigured: !!process.env.CRON_SECRET,
    supportedPlatforms: ['twitter', 'linkedin', 'facebook', 'facebook_page', 'instagram (simulation)', 'youtube (simulation)'],
    note: 'Use POST with Bearer token to trigger publication'
  })
}