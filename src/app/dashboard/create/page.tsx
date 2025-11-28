'use client'

import { useState } from 'react'
import { createPost } from '@/app/actions/posts'
import PlatformSelector from '@/components/PlatformSelector'
import CharacterCounter from '@/components/CharacterCounter'
import MediaUploader from '@/components/MediaUploader'
import { Calendar, Send } from 'lucide-react'

export default function CreatePostPage() {
  const [content, setContent] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [mediaUrls, setMediaUrls] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const MAX_CHARS = 280

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    formData.append('media_urls', JSON.stringify(mediaUrls))
    
    const result = await createPost(formData)

    if (result?.error) {
      setError(result.error)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Créer un post</h1>
        <p className="text-gray-600 mt-2">Rédige et programme ton contenu sur plusieurs plateformes</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main content area */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          {/* Textarea */}
          <div className="mb-4">
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
              Contenu du post *
            </label>
            <textarea
              id="content"
              name="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              required
              placeholder="Qu'as-tu en tête ?"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
            />
            <div className="mt-2">
              <CharacterCounter current={content.length} max={MAX_CHARS} />
            </div>
          </div>

          {/* Media upload */}
          <MediaUploader 
            onMediaUploaded={setMediaUrls}
            existingMedia={mediaUrls}
          />
        </div>

        {/* Platform selector */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <PlatformSelector />
        </div>

        {/* Scheduling */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <label htmlFor="scheduled_at" className="block text-sm font-medium text-gray-700 mb-3">
            <div className="flex items-center gap-2">
              <Calendar size={18} />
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
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
          <p className="text-sm text-gray-500 mt-2">
            {scheduledDate 
              ? `Sera publié le ${new Date(scheduledDate).toLocaleDateString('fr-FR')} à ${new Date(scheduledDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
              : 'Laisse vide pour enregistrer comme brouillon'
            }
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting || content.trim().length === 0}
            className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Send size={20} />
            {isSubmitting ? 'Publication...' : scheduledDate ? 'Programmer' : 'Enregistrer comme brouillon'}
          </button>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition duration-200"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}