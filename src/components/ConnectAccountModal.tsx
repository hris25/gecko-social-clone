'use client'

import { useState } from 'react'
import { connectSocialAccount } from '@/app/actions/social-accounts'
import { Facebook, Instagram, Twitter, Linkedin, Youtube, X } from 'lucide-react'

interface ConnectAccountModalProps {
  isOpen: boolean
  onClose: () => void
}

const platforms = [
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'bg-blue-600', oauth: true },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'bg-pink-600', oauth: false },
  { id: 'twitter', name: 'Twitter/X', icon: Twitter, color: 'bg-sky-500', oauth: true },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'bg-blue-700', oauth: true }, // ⬅️ Activé
  { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'bg-red-600', oauth: false },
]

export default function ConnectAccountModal({ isOpen, onClose }: ConnectAccountModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState('')
  const [username, setUsername] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handlePlatformClick = (platform: typeof platforms[0]) => {
    if (platform.oauth) {
      if (platform.id === 'facebook') {
        window.location.href = '/api/auth/facebook'
      } else if (platform.id === 'twitter') {
        window.location.href = '/api/auth/twitter'
      } else if (platform.id === 'linkedin') {
        window.location.href = '/api/auth/linkedin'
      }
    } else {
      setSelectedPlatform(platform.id)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    const formData = new FormData()
    formData.append('platform', selectedPlatform)
    formData.append('username', username)
    formData.append('access_token', accessToken)

    const result = await connectSocialAccount(formData)

    if (result?.error) {
      setError(result.error)
      setIsSubmitting(false)
    } else {
      setSelectedPlatform('')
      setUsername('')
      setAccessToken('')
      setIsSubmitting(false)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Connecter un compte</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X size={24} />
          </button>
        </div>

        {!selectedPlatform ? (
          <>
            {/* Info box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>🔐 OAuth sécurisé :</strong> Facebook utilise OAuth (authentification sécurisée). 
                Les autres plateformes utilisent une simulation pour la démo.
              </p>
            </div>

            {/* Sélection de la plateforme */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Choisis une plateforme
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {platforms.map((platform) => {
                  const Icon = platform.icon

                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => handlePlatformClick(platform)}
                      className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${platform.color} border-transparent text-white hover:opacity-90 relative`}
                    >
                      <Icon size={24} className="mb-2" />
                      <span className="text-sm font-medium">{platform.name}</span>
                      {platform.oauth && (
                        <span className="absolute top-1 right-1 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                          OAuth
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Mode simulation</strong> pour {platforms.find(p => p.id === selectedPlatform)?.name}. 
                Entre n'importe quelles valeurs pour tester.
              </p>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Nom d'utilisateur *
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="ton_username"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label htmlFor="access_token" className="block text-sm font-medium text-gray-700 mb-2">
                Access Token (simulation) *
              </label>
              <input
                type="text"
                id="access_token"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required
                placeholder="token_simulation_xyz123"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition duration-200 disabled:bg-gray-400"
              >
                {isSubmitting ? 'Connexion...' : 'Connecter'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatform('')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Retour
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}