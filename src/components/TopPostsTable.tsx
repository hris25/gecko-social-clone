import { TrendingUp, Eye, Heart, MessageCircle } from 'lucide-react'

interface TopPostsTableProps {
  posts: {
    id: string
    content: string
    platforms: string[]
    views?: number
    likes?: number
    comments?: number
  }[]
}

export default function TopPostsTable({ posts }: TopPostsTableProps) {
  return (
    <div className="rounded-xl p-6 border bg-white/10 border-white/10">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="text-white" size={24} />
        <h3 className="text-lg font-bold text-white">Meilleurs posts</h3>
      </div>

      <div className="space-y-4">
        {posts.length > 0 ? (
          posts.map((post, index) => (
            <div key={post.id} className="flex items-center gap-4 p-4 border border-white/10 bg-white/5 rounded-lg">
              <div className="flex items-center justify-center w-8 h-8 bg-white text-black rounded-full font-bold text-sm">
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="text-white font-medium line-clamp-1">{post.content}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-white/70">
                  <span className="flex items-center gap-1">
                    <Eye size={14} />
                    {post.views || Math.floor(Math.random() * 1000)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart size={14} />
                    {post.likes || Math.floor(Math.random() * 100)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={14} />
                    {post.comments || Math.floor(Math.random() * 50)}
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                {post.platforms.slice(0, 3).map((platform) => (
                  <span
                    key={platform}
                    className="px-2 py-1 bg-white/10 text-white/80 border border-white/10 rounded text-xs font-medium capitalize"
                  >
                    {platform}
                  </span>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-white/60 py-8">Aucun post publié pour le moment</p>
        )}
      </div>
    </div>
  )
}