import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchConversations, type ConversationSummary } from '../api/messages'

const timeFormat = new Intl.DateTimeFormat('es-GT', { dateStyle: 'short', timeStyle: 'short' })

export default function Messages() {
  const { t } = useTranslation()
  const [result, setResult] = useState<{ list?: ConversationSummary[]; error?: boolean } | null>(null)

  useEffect(() => {
    let cancelled = false

    function load() {
      fetchConversations()
        .then((list) => {
          if (!cancelled) setResult({ list })
        })
        .catch(() => {
          if (!cancelled) setResult((previous) => (previous?.list ? previous : { error: true }))
        })
    }

    load()
    const timer = setInterval(load, 15000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  if (!result) {
    return <main className="mx-auto max-w-3xl px-4 py-8">{t('messages.loading')}</main>
  }
  if (result.error || !result.list) {
    return <main className="mx-auto max-w-3xl px-4 py-8 text-red-600">{t('messages.error')}</main>
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('messages.title')}</h1>

      {result.list.length === 0 ? (
        <div className="mt-6">
          <p>{t('messages.empty')}</p>
          <p className="text-sm text-gray-600">{t('messages.emptyHint')}</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {result.list.map((conversation) => (
            <li key={conversation.id}>
              <Link
                to={`/mensajes/${conversation.id}`}
                className="flex gap-4 rounded-xl border border-gray-200 p-4 hover:bg-gray-100"
              >
                {conversation.photoUrl ? (
                  <img
                    src={conversation.photoUrl}
                    alt=""
                    className="h-16 w-24 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                    {t('vehicle.noPhoto')}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{conversation.vehicleTitle}</p>
                    <span className="shrink-0 text-xs text-gray-500">
                      {timeFormat.format(new Date(conversation.lastMessageAt))}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {conversation.role === 'BUYER' ? t('messages.buying') : t('messages.selling')} ·{' '}
                    {conversation.otherName}
                  </p>
                  <p className="truncate text-sm">{conversation.lastMessage}</p>
                </div>

                {conversation.unread > 0 && (
                  <span className="self-center rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                    {conversation.unread}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}