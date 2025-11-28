'use client'

import { Facebook, Instagram, Twitter, Linkedin, Youtube, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { deleteSocialAccount, toggleAccountStatus } from '@/app/actions/social-accounts'
import { useState } from 'react'

interface SocialAccountCardProps {
  account: {
    id: string
    platform: string
    platform_username: string
    is_active: boolean
    created_at: string
  }
}

const platformConfig: { [key: string]: { icon: any; color: string; name: string } } = {
  facebook: { icon: Facebook, color: 'bg-blue-600', name: 'Facebook' },
  instagram: { icon: Instagram, color: 'bg-pink-600', name: 'Instagram' },
  twitter: { icon: Twitter, color: 'bg-sky-500', name: 'Twitter/X' },
  linkedin: { icon: Linkedin, color: 'bg-blue-700', name: 'LinkedIn' },
  youtube: { icon: Youtube, color: 'bg-red-600', name: 'YouTube' },
}

export default function SocialAccountCard({ account }: SocialAccountCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isToggling, setIsToggling] = useState(false)

  const config = platformConfig[account.platform] || {
    icon: CheckCircle,
    color: 'bg-gray-600',
    name: account.platform,
  }
  const Icon = config.icon

  const handleDelete = async () => {
    if (!confirm(`Es-tu sûr de vouloir déconnecter ce compte ${config.name} ?`)) return

    setIsDeleting(true)
    await deleteSocialAccount(account.id)
  }

  const handleToggle = async () => {
    setIsToggling(true)
    await toggleAccountStatus(account.id, !account.is_active)
    setIsToggling(false)
  }

  return (
    <div className="rounded-xl p-6 border bg-white/10 border-white/10 hover:bg-white/15 transition-all">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4 flex-1">
          {/* Icon */}
          <div className={`${config.color} p-4 rounded-xl`}>
            <Icon size={32} className="text-white" />
          </div>

          {/* Info */}
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white">{config.name}</h3>
            <p className="text-white/70 mt-1">@{account.platform_username}</p>
            <p className="text-sm text-white/60 mt-2">
              Connecté le {new Date(account.created_at).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>

        {/* Status badge */}
        <div className="flex items-center gap-2">
          {account.is_active ? (
            <span className="flex items-center gap-1 px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm font-medium">
              <CheckCircle size={14} />
              Actif
            </span>
          ) : (
            <span className="flex items-center gap-1 px-3 py-1 bg-white/10 text-white/80 rounded-full text-sm font-medium">
              <XCircle size={14} />
              Inactif
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
        <button
          onClick={handleToggle}
          disabled={isToggling}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors border ${
            account.is_active
              ? 'bg-orange-500/20 text-orange-300 border-orange-500/30'
              : 'bg-green-500/20 text-green-300 border-green-500/30'
          } disabled:opacity-50`}
        >
          {isToggling ? 'Chargement...' : account.is_active ? 'Désactiver' : 'Activer'}
        </button>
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