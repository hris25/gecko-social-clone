'use client'

import { useState } from 'react'
import { deleteAccount } from '@/app/actions/settings'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function DangerZone() {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  const handleDelete = async () => {
    if (confirmText !== 'SUPPRIMER') {
      alert('Tape "SUPPRIMER" pour confirmer')
      return
    }

    setIsDeleting(true)
    const result = await deleteAccount()

    if (result.success) {
      router.push('/')
    } else {
      setIsDeleting(false)
      alert(result.error)
    }
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border-2 border-red-200">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="text-red-600" size={24} />
        <h2 className="text-xl font-bold text-red-900">Zone de danger</h2>
      </div>

      <p className="text-gray-600 mb-6">
        Une fois ton compte supprimé, toutes tes données seront définitivement perdues. Cette action est irréversible.
      </p>

      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
        >
          <Trash2 size={20} />
          Supprimer mon compte
        </button>
      ) : (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-semibold mb-2">⚠️ Confirme la suppression</p>
            <p className="text-red-700 text-sm mb-4">
              Cette action est irréversible. Tous tes posts, comptes sociaux connectés et données seront supprimés.
            </p>
            <p className="text-red-700 text-sm">
              Tape <strong>SUPPRIMER</strong> ci-dessous pour confirmer :
            </p>
          </div>

          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="Tape SUPPRIMER"
            className="w-full px-4 py-3 border-2 border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
          />

          <div className="flex gap-3">
            <button
              onClick={handleDelete}
              disabled={isDeleting || confirmText !== 'SUPPRIMER'}
              className="flex-1 bg-red-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-red-700 transition duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isDeleting ? 'Suppression...' : 'Confirmer la suppression'}
            </button>
            <button
              onClick={() => {
                setShowConfirm(false)
                setConfirmText('')
              }}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  )
}