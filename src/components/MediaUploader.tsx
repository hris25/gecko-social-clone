'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Image, Video, Upload, X, Loader2 } from 'lucide-react'

interface MediaUploaderProps {
  onMediaUploaded: (urls: string[]) => void
  existingMedia?: string[]
}

export default function MediaUploader({ onMediaUploaded, existingMedia = [] }: MediaUploaderProps) {
  const [mediaUrls, setMediaUrls] = useState<string[]>(existingMedia)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    const newUrls: string[] = []

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non authentifié')

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Validation
        const maxSize = 10 * 1024 * 1024 // 10MB
        if (file.size > maxSize) {
          alert(`${file.name} est trop volumineux (max 10MB)`)
          continue
        }

        // Générer un nom unique
        const fileExt = file.name.split('.').pop()
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

        // Upload vers Supabase Storage
        const { data, error } = await supabase.storage
          .from('post-media')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
          })

        if (error) {
          console.error('Erreur upload:', error)
          alert(`Erreur lors de l'upload de ${file.name}`)
          continue
        }

        // Récupérer l'URL publique
        const { data: { publicUrl } } = supabase.storage
          .from('post-media')
          .getPublicUrl(fileName)

        newUrls.push(publicUrl)
        setUploadProgress(((i + 1) / files.length) * 100)
      }

      const updatedUrls = [...mediaUrls, ...newUrls]
      setMediaUrls(updatedUrls)
      onMediaUploaded(updatedUrls)
      
    } catch (error) {
      console.error('Erreur:', error)
      alert('Erreur lors de l\'upload')
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeMedia = (urlToRemove: string) => {
    const updatedUrls = mediaUrls.filter(url => url !== urlToRemove)
    setMediaUrls(updatedUrls)
    onMediaUploaded(updatedUrls)
  }

  const isVideo = (url: string) => {
    return url.match(/\.(mp4|webm|ogg|mov)$/i)
  }

  return (
    <div className="space-y-4">
      {/* Upload button */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />
        
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-indigo-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex flex-col items-center gap-3">
            {isUploading ? (
              <>
                <Loader2 className="text-indigo-600 animate-spin" size={32} />
                <p className="text-gray-600 font-medium">Upload en cours... {Math.round(uploadProgress)}%</p>
              </>
            ) : (
              <>
                <Upload className="text-gray-400" size={32} />
                <div className="text-center">
                  <p className="text-gray-600 font-medium">Clique pour ajouter des médias</p>
                  <p className="text-sm text-gray-500 mt-1">Images ou vidéos (max 10MB chacun)</p>
                </div>
              </>
            )}
          </div>
        </button>
      </div>

      {/* Preview des médias */}
      {mediaUrls.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {mediaUrls.map((url, index) => (
            <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200">
              {isVideo(url) ? (
                <div className="relative aspect-square bg-gray-900 flex items-center justify-center">
                  <Video className="text-white" size={32} />
                  <video
                    src={url}
                    className="absolute inset-0 w-full h-full object-cover opacity-50"
                  />
                </div>
              ) : (
                <img
                  src={url}
                  alt={`Media ${index + 1}`}
                  className="w-full aspect-square object-cover"
                />
              )}
              
              {/* Bouton de suppression */}
              <button
                type="button"
                onClick={() => removeMedia(url)}
                className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}