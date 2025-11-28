import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import StatsCard from '@/components/StatsCard'
import PostsChart from '@/components/PostsChart'
import PlatformsChart from '@/components/PlatformsChart'
import TopPostsTable from '@/components/TopPostsTable'
import { BarChart3, FileText, Calendar, TrendingUp } from 'lucide-react'

export default async function AnalyticsPage() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  // Récupérer tous les posts
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  const totalPosts = posts?.length || 0
  const publishedPosts = posts?.filter(p => p.status === 'published').length || 0
  const scheduledPosts = posts?.filter(p => p.status === 'scheduled').length || 0
  const draftPosts = posts?.filter(p => p.status === 'draft').length || 0

  // Calculer les posts par mois (6 derniers mois)
  const monthsData = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthName = date.toLocaleDateString('fr-FR', { month: 'short' })
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)

    const monthPosts = posts?.filter(p => {
      const postDate = new Date(p.created_at)
      return postDate >= monthStart && postDate <= monthEnd
    }) || []

    monthsData.push({
      name: monthName.charAt(0).toUpperCase() + monthName.slice(1),
      publies: monthPosts.filter(p => p.status === 'published').length,
      programmes: monthPosts.filter(p => p.status === 'scheduled').length,
      brouillons: monthPosts.filter(p => p.status === 'draft').length,
    })
  }

  // Répartition par plateforme
  const platformsCount: { [key: string]: number } = {}
  posts?.forEach(post => {
    post.platforms.forEach((platform: string) => {
      const platformName = platform.charAt(0).toUpperCase() + platform.slice(1)
      platformsCount[platformName] = (platformsCount[platformName] || 0) + 1
    })
  })

  const platformsData = Object.entries(platformsCount).map(([name, value]) => ({
    name: name === 'Twitter' ? 'Twitter/X' : name,
    value,
  }))

  // Meilleurs posts (simulés avec des posts publiés)
  const topPosts = posts?.filter(p => p.status === 'published').slice(0, 5) || []

  // Calculer les changements (simulés)
  const totalChange = 12
  const publishedChange = 8
  const engagementRate = 4.2

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Statistiques</h1>
        <p className="text-white/70 mt-2">Analyse de tes performances sur les réseaux sociaux</p>
      </div>

      {/* Info banner */}
      <div className="rounded-lg p-4 mb-6 border border-blue-500/30 bg-blue-500/10">
        <p className="text-sm text-blue-300">
          <strong>📊 Données simulées :</strong> Les statistiques d&apos;engagement (vues, likes, commentaires) sont simulées. 
          Dans une vraie application, ces données proviendraient des API des réseaux sociaux.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total de posts"
          value={totalPosts}
          change={totalChange}
          icon={FileText}
          color="bg-indigo-600"
        />
        <StatsCard
          title="Posts publiés"
          value={publishedPosts}
          change={publishedChange}
          icon={TrendingUp}
          color="bg-green-600"
        />
        <StatsCard
          title="Posts programmés"
          value={scheduledPosts}
          icon={Calendar}
          color="bg-blue-600"
        />
        <StatsCard
          title="Taux d'engagement"
          value={`${engagementRate}%`}
          change={0.5}
          icon={BarChart3}
          color="bg-purple-600"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <PostsChart data={monthsData} />
        <PlatformsChart data={platformsData} />
      </div>

      {/* Top Posts Table */}
      <TopPostsTable posts={topPosts} />

      {/* Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">Meilleur jour</h3>
          <p className="text-3xl font-bold mb-2">Mardi</p>
          <p className="text-blue-100 text-sm">Le plus d&apos;engagement en moyenne</p>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">Meilleure heure</h3>
          <p className="text-3xl font-bold mb-2">18h - 20h</p>
          <p className="text-purple-100 text-sm">Pic d&apos;activité de ton audience</p>
        </div>
        
        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">Plateforme top</h3>
          <p className="text-3xl font-bold mb-2">
            {platformsData.length > 0 
              ? platformsData.reduce((prev, current) => (prev.value > current.value) ? prev : current).name
              : 'N/A'
            }
          </p>
          <p className="text-pink-100 text-sm">Meilleure performance globale</p>
        </div>
      </div>
    </div>
  )
}