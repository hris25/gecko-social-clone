'use client'

import { useState } from 'react'
import { Zap } from 'lucide-react'

export default function PublishTestButton() {
  const [isPublishing, setIsPublishing] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleTestPublish = async () => {
    setIsPublishing(true)
    setResult(null)

    try {
      const response = await fetch('/api/publish', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET || 'ton_secret_super_securise_123456'}`,
        },
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({ error: 'Erreur lors de la publication' })
    } finally {
      setIsPublishing(false)
    }
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Zap className="text-yellow-600 mt-1" size={20} />
        <div className="flex-1">
          <h3 className="font-semibold text-yellow-900 mb-2">Test de publication automatique</h3>
          <p className="text-sm text-yellow-800 mb-4">
            Clique pour déclencher manuellement la publication des posts programmés.
          </p>
          <button
            onClick={handleTestPublish}
            disabled={isPublishing}
            className="bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-yellow-700 transition disabled:opacity-50"
          >
            {isPublishing ? 'Publication en cours...' : 'Tester la publication'}
          </button>

          {result && (
            <div className={`mt-4 p-3 rounded-lg ${
              result.error 
                ? 'bg-red-50 border border-red-200 text-red-700'
                : 'bg-green-50 border border-green-200 text-green-700'
            }`}>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}