import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api/client'
import { startConversation } from '../api/messages'

export default function ContactForm({ vehicleId }: { vehicleId: number }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [text, setText] = useState(() => t('contact.defaultMessage'))
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const body = text.trim()
    if (!body) return

    setError(null)
    setSending(true)
    try {
      const { conversationId } = await startConversation(vehicleId, body)
      navigate(`/mensajes/${conversationId}`)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(t('contact.sold'))
      } else if (err instanceof ApiError && err.status === 403) {
        setError(t('contact.blocked'))
      } else if (err instanceof ApiError && err.status === 401) {
        setError(t('sell.sessionExpired'))
      } else {
        setError(t('contact.error'))
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 rounded-xl border border-gray-200 p-3">
      <label className="block">
        <span className="text-sm font-medium">{t('contact.title')}</span>
        <textarea
          required
          rows={4}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2"
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {sending ? t('contact.sending') : t('contact.send')}
      </button>
    </form>
  )
}