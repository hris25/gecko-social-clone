'use client'

import { useState } from 'react'
import { updateEmail, updatePassword } from '@/app/actions/settings'
import { Shield, Mail, Lock } from 'lucide-react'

interface SecuritySettingsProps {
  currentEmail: string
}

export default function SecuritySettings({ currentEmail }: SecuritySettingsProps) {
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false)
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false)
  const [emailMessage, setEmailMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailMessage(null)
    setIsSubmittingEmail(true)

    const formData = new FormData()
    formData.append('email', newEmail)

    const result = await updateEmail(formData)

    if (result.error) {
      setEmailMessage({ type: 'error', text: result.error })
    } else {
      setEmailMessage({ type: 'success', text: result.message || 'Email mis à jour' })
      setNewEmail('')
    }
    setIsSubmittingEmail(false)
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordMessage(null)
    setIsSubmittingPassword(true)

    const formData = new FormData()
    formData.append('new_password', newPassword)
    formData.append('confirm_password', confirmPassword)

    const result = await updatePassword(formData)

    if (result.error) {
      setPasswordMessage({ type: 'error', text: result.error })
    } else {
      setPasswordMessage({ type: 'success', text: result.message || 'Mot de passe modifié' })
      setNewPassword('')
      setConfirmPassword('')
    }
    setIsSubmittingPassword(false)
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="text-indigo-600" size={24} />
        <h2 className="text-xl font-bold text-gray-900">Sécurité</h2>
      </div>

      <div className="space-y-8">
        {/* Changer l'email */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Mail size={20} className="text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Changer l'email</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">Email actuel : <strong>{currentEmail}</strong></p>
          
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label htmlFor="new_email" className="block text-sm font-medium text-gray-700 mb-2">
                Nouvel email
              </label>
              <input
                type="email"
                id="new_email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="nouveau@email.com"
              />
            </div>

            {emailMessage && (
              <div className={`p-4 rounded-lg ${
                emailMessage.type === 'success' 
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {emailMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmittingEmail}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition duration-200 disabled:bg-gray-400"
            >
              {isSubmittingEmail ? 'Modification...' : 'Modifier l\'email'}
            </button>
          </form>
        </div>

        <hr className="border-gray-200" />

        {/* Changer le mot de passe */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Lock size={20} className="text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Changer le mot de passe</h3>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="new_password" className="block text-sm font-medium text-gray-700 mb-2">
                Nouveau mot de passe
              </label>
              <input
                type="password"
                id="new_password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700 mb-2">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                id="confirm_password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="••••••••"
              />
            </div>

            {passwordMessage && (
              <div className={`p-4 rounded-lg ${
                passwordMessage.type === 'success' 
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {passwordMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmittingPassword}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition duration-200 disabled:bg-gray-400"
            >
              {isSubmittingPassword ? 'Modification...' : 'Modifier le mot de passe'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}