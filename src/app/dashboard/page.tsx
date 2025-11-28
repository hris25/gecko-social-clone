import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { Calendar, Users, FileText, TrendingUp } from 'lucide-react'
import PublishTestButton from '@/components/PublishTestButton'
import Link from 'next/link'

export default async function DashboardPage() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  // Récupérer les statistiques
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user?.id)

  const { data: socialAccounts } = await supabase
    .from('social_accounts')
    .select('*')
    .eq('user_id', user?.id)

  const scheduledPosts = posts?.filter(p => p.status === 'scheduled').length || 0
  const publishedPosts = posts?.filter(p => p.status === 'published').length || 0

  const stats = [
    {
      icon: Users,
      label: 'Comptes connectés',
      value: socialAccounts?.length || 0,
      color: 'bg-blue-500',
    },
    {
      icon: Calendar,
      label: 'Posts programmés',
      value: scheduledPosts,
      color: 'bg-purple-500',
    },
    {
      icon: FileText,
      label: 'Posts publiés',
      value: publishedPosts,
      color: 'bg-green-500',
    },
    {
      icon: TrendingUp,
      label: 'Total posts',
      value: posts?.length || 0,
      color: 'bg-orange-500',
    },
  ]

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-white/70 mt-2">Bienvenue, {user?.user_metadata?.full_name || user?.email} 👋</p>
      </div>

      {/* Ajout du bouton de test */}
      <div className="mb-8">
        <PublishTestButton />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-xl p-6 border bg-white/10 border-white/10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">{stat.label}</p>
                  <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl p-6 border bg-white/10 border-white/10">
        <h2 className="text-xl font-bold text-white mb-4">Actions rapides</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/dashboard/create"
            className="p-4 rounded-lg border border-white/10 text-center"
          >
            <FileText className="mx-auto mb-2 text-white" size={32} />
            <p className="font-semibold text-white">Créer un post</p>
          </Link>
          <Link
            href="/dashboard/accounts"
            className="p-4 rounded-lg border border-white/10 text-center"
          >
            <Users className="mx-auto mb-2 text-white" size={32} />
            <p className="font-semibold text-white">Connecter un compte</p>
          </Link>
          <Link
            href="/dashboard/calendar"
            className="p-4 rounded-lg border border-white/10 text-center"
          >
            <Calendar className="mx-auto mb-2 text-white" size={32} />
            <p className="font-semibold text-white">Voir le calendrier</p>
          </Link>
        </div>
      </div>

      {/* Posts récents */}
      {posts && posts.length > 0 && (
        <div className="mt-8 rounded-xl p-6 border bg-white/10 border-white/10">
          <h2 className="text-xl font-bold text-white mb-4">Posts récents</h2>
          <div className="space-y-4">
            {posts.slice(0, 5).map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between p-4 rounded-lg border border-white/10 bg-white/5"
              >
                <div className="flex-1">
                  <p className="text-white font-medium line-clamp-1">{post.content}</p>
                  <p className="text-sm text-white/60 mt-1">
                    {new Date(post.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  post.status === 'published' 
                    ? 'bg-green-500/20 text-green-300'
                    : post.status === 'scheduled'
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-white/10 text-white/80'
                }`}>
                  {post.status === 'published' ? 'Publié' : post.status === 'scheduled' ? 'Programmé' : 'Brouillon'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}