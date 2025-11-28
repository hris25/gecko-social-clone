'use client'

import { Calendar, Edit, Trash2, Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react'
import { deletePost } from '@/app/actions/posts'
import { useState } from 'react'
import Link from 'next/link'

interface PostCardProps {
  post: {
    id: string
    content: string
    status: string
    scheduled_at: string | null
    platforms: string[]
    created_at: string
  }
}

const platformIcons: { [key: string]: any } = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  linkedin: Linkedin,
  youtube: Youtube,
}

const platformColors: { [key: string]: string } = {
  facebook: 'bg-blue-600',
  instagram: 'bg-pink-600',
  twitter: 'bg-sky-500',
  linkedin: 'bg-blue-700',
  youtube: 'bg-red-600',
}

export default function PostCard({ post }: PostCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Es-tu sûr de vouloir supprimer ce post ?')) return
    
    setIsDeleting(true)
    await deletePost(post.id)
  }

  const statusConfig = {
    draft: { label: 'Brouillon', color: 'bg-white/10 text-white/80' },
    scheduled: { label: 'Programmé', color: 'bg-blue-500/20 text-blue-300' },
    published: { label: 'Publié', color: 'bg-green-500/20 text-green-300' },
    failed: { label: 'Échoué', color: 'bg-red-500/20 text-red-300' },
  }

  const status = statusConfig[post.status as keyof typeof statusConfig] || statusConfig.draft

  return (
    <div className="rounded-xl p-6 border bg-white/10 border-white/10 hover:bg-white/15 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-white font-medium line-clamp-3 mb-2">{post.content}</p>
          
          {/* Platforms */}
          <div className="flex gap-2 mb-3">
            {post.platforms.map((platform) => {
              const Icon = platformIcons[platform]
              const color = platformColors[platform]
              
              return Icon ? (
                <div
                  key={platform}
                  className={`${color} p-2 rounded-lg`}
                  title={platform}
                >
                  <Icon size={16} className="text-white" />
                </div>
              ) : null
            })}
          </div>

          {/* Date info */}
          <div className="flex items-center gap-4 text-sm text-white/60">
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {post.scheduled_at
                ? `Programmé: ${new Date(post.scheduled_at).toLocaleDateString('fr-FR')} ${new Date(post.scheduled_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                : `Créé: ${new Date(post.created_at).toLocaleDateString('fr-FR')}`
              }
            </span>
          </div>
        </div>

        {/* Status badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${status.color}`}>
          {status.label}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-white/10">
        <Link
          href={`/dashboard/posts/${post.id}/edit`}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-white/10 text-white rounded-lg font-medium"
        >
          <Edit size={16} />
          Modifier
        </Link>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="flex items-center justify-center gap-2 px-4 py-2 border border-red-500/30 text-red-300 rounded-lg hover:bg-red-500/10 transition-colors font-medium disabled:opacity-50"
        >
          <Trash2 size={16} />
          {isDeleting ? 'Suppression...' : 'Supprimer'}
        </button>
      </div>
    </div>
  )
}