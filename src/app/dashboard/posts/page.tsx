import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import PostCard from '@/components/PostCard'
import Link from 'next/link'
import { Plus, FileText } from 'lucide-react'

export default async function PostsPage() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)
  
  const { data: { user } } = await supabase.auth.getUser()

  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Mes posts</h1>
          <p className="text-white/70 mt-2">Gère tous tes contenus programmés et publiés</p>
        </div>
        <Link
          href="/dashboard/create"
          className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
        >
          <Plus size={20} />
          Nouveau post
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-xl p-4 border bg-white/10 border-white/10 mb-6">
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white text-black rounded-lg font-medium">
            Tous ({posts?.length || 0})
          </button>
          <button className="px-4 py-2 text-white/70 hover:bg-white/10 rounded-lg font-medium">
            Brouillons ({posts?.filter(p => p.status === 'draft').length || 0})
          </button>
          <button className="px-4 py-2 text-white/70 hover:bg-white/10 rounded-lg font-medium">
            Programmés ({posts?.filter(p => p.status === 'scheduled').length || 0})
          </button>
          <button className="px-4 py-2 text-white/70 hover:bg-white/10 rounded-lg font-medium">
            Publiés ({posts?.filter(p => p.status === 'published').length || 0})
          </button>
        </div>
      </div>

      {/* Posts grid */}
      {posts && posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl p-12 text-center border bg-white/10 border-white/10">
          <FileText className="mx-auto text-white/70 mb-4" size={64} />
          <h3 className="text-xl font-semibold text-white mb-2">Aucun post</h3>
          <p className="text-white/70 mb-6">Commence par créer ton premier post !</p>
          <Link
            href="/dashboard/create"
            className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
          >
            <Plus size={20} />
            Créer un post
          </Link>
        </div>
      )}
    </div>
  )
}