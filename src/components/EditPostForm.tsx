'use client'

import { useState } from 'react'
import { updatePost } from '@/app/actions/posts'
import PlatformSelector from '@/components/PlatformSelector'
import CharacterCounter from '@/components/CharacterCounter'
import { Calendar, Send } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface EditPostFormProps {
  post: {
    id: string
    content: string
    platforms: string[]
    scheduled_at: string | null
  }
}

export default function EditPostForm({ post }: EditPostFormProps) {
  const router = useRouter()
  const [content, setContent] = useState(post.content)
  const [scheduledDate, setScheduledDate] = useState(
    post.scheduled_at ? new Date(post.scheduled_at).toISOString().slice(0, 16) : ''
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const MAX_CHARS = 280

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const result = await updatePost(post.id, formData)

    if (result?.error) {
      setError(result.error)
      setIsSubmitting(false)
    } else {
      router.push('/dashboard/posts')
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Modifier le post</h1>
        <p className="text-white/70 mt-2">Mets à jour ton contenu</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl p-6 border bg-white/10 border-white/10">
          <div className="mb-4">
            <label htmlFor="content" className="block text-sm font-medium text-white/80 mb-2">
              Contenu du post *
            </label>
            <textarea
              id="content"
              name="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              required
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#A46EDB] focus:border-transparent outline-none resize-none"
            />
            <div className="mt-2">
              <CharacterCounter current={content.length} max={MAX_CHARS} />
            </div>
          </div>
        </div>

        <div className="rounded-xl p-6 border bg-white/10 border-white/10">
          <PlatformSelector defaultSelected={post.platforms} />
        </div>

        <div className="rounded-xl p-6 border bg-white/10 border-white/10">
          <label htmlFor="scheduled_at" className="block text-sm font-medium text-white/80 mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="text-white" size={18} />
              Programmer la publication (optionnel)
            </div>
          </label>
          <input
            type="datetime-local"
            id="scheduled_at"
            name="scheduled_at"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            min={new Date().toISOString().slice(0, 16)}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#A46EDB] focus:border-transparent outline-none"
          />
          <p className="text-sm text-white/60 mt-2">
            {scheduledDate 
              ? `Sera publié le ${new Date(scheduledDate).toLocaleDateString('fr-FR')} à ${new Date(scheduledDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
              : 'Laisse vide pour enregistrer comme brouillon'
            }
          </p>
        </div>

        {error && (
          <div className="rounded-lg p-4 border border-red-500/30 bg-red-500/10 text-red-300">
            {error}
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-white text-black py-3 px-6 rounded-lg font-semibold hover:bg-white/90 transition duration-200 disabled:bg-white/30 disabled:text-white/60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Send size={20} />
            {isSubmitting ? 'Mise à jour...' : 'Mettre à jour'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 border border-white/10 text-white/80 rounded-lg font-semibold hover:bg-white/10 transition duration-200"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}