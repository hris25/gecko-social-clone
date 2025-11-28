'use client'

import { useState } from 'react'
import SocialAccountCard from '@/components/SocialAccountCard'
import ConnectAccountModal from '@/components/ConnectAccountModal'
import { Plus, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface AccountsPageClientProps {
  accounts: any[]
}

export default function AccountsPageClient({ accounts: initialAccounts }: AccountsPageClientProps) {
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleClose = () => {
    setIsModalOpen(false)
    router.refresh() // Recharger les données depuis le serveur
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Comptes sociaux</h1>
          <p className="text-white/70 mt-2">
            <Users className="inline mr-2" size={18} />
            {initialAccounts.length} compte{initialAccounts.length > 1 ? 's' : ''} connecté{initialAccounts.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
        >
          <Plus size={20} />
          Connecter un compte
        </button>
      </div>

      {/* Info box */}
      <div className="rounded-lg p-4 mb-6 border border-yellow-500/30 bg-yellow-500/10">
        <p className="text-sm text-yellow-300">
          <strong>🚧 Fonctionnalité en développement :</strong> L&apos;intégration OAuth avec les vraies API des réseaux sociaux 
          sera implémentée dans les prochaines étapes. Pour le moment, tu peux simuler la connexion de comptes.
        </p>
      </div>

      {/* Accounts grid */}
      {initialAccounts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {initialAccounts.map((account) => (
            <SocialAccountCard key={account.id} account={account} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl p-12 text-center border bg-white/10 border-white/10">
          <Users className="mx-auto text-white/70 mb-4" size={64} />
          <h3 className="text-xl font-semibold text-white mb-2">Aucun compte connecté</h3>
          <p className="text-white/70 mb-6">Connecte tes comptes sociaux pour commencer à publier</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
          >
            <Plus size={20} />
            Connecter mon premier compte
          </button>
        </div>
      )}

      {/* Modal */}
      <ConnectAccountModal
        isOpen={isModalOpen}
        onClose={handleClose}
      />
    </div>
  )
}

