import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  blockUser,
  fetchConversation,
  markRead,
  sendMessage,
  unblockUser,
  type ConversationDetail,
} from '../api/messages'
import type { SafePlace } from '../api/places'
import { useAuth } from '../auth/AuthContext'
import PlacePicker from '../components/PlacePicker'

const timeFormat = new Intl.DateTimeFormat('es-GT', { dateStyle: 'short', timeStyle: 'short' })

interface State {
  id: string
  detail?: ConversationDetail
  error?: boolean
}

export default function ConversationPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { user } = useAuth()

  const [state, setState] = useState<State | null>(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState(false)
  const [showPlaces, setShowPlaces] = useState(false)
  const [blockBusy, setBlockBusy] = useState(false)
  const [blockError, setBlockError] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastCount = useRef(-1)

  useEffect(() => {
    let cancelled = false
    lastCount.current = -1

    function load() {
      fetchConversation(id)
        .then((detail) => {
          if (cancelled) return
          setState({ id, detail })

          // Mark as read when the chat opens or new messages arrive
          if (detail.messages.length !== lastCount.current) {
            lastCount.current = detail.messages.length
            markRead(id)
              .then(() => window.dispatchEvent(new Event('messages-read')))
              .catch(() => {
                // Not critical: the counter will catch up on the next refresh
              })
          }
        })
        .catch(() => {
          if (!cancelled) {
            setState((previous) => (previous?.id === id && previous.detail ? previous : { id, error: true }))
          }
        })
    }

    load()
    const timer = setInterval(load, 8000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [id])

  const messageCount = state?.detail?.messages.length ?? 0
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messageCount])

  async function send(body: string): Promise<boolean> {
    setSending(true)
    setSendError(false)
    try {
      const message = await sendMessage(id, body)
      setState((previous) =>
        previous?.detail
          ? { ...previous, detail: { ...previous.detail, messages: [...previous.detail.messages, message] } }
          : previous,
      )
      return true
    } catch {
      setSendError(true)
      return false
    } finally {
      setSending(false)
    }
  }

  async function handleSend(event: FormEvent) {
    event.preventDefault()
    const body = text.trim()
    if (!body) return
    if (await send(body)) {
      setText('')
    }
  }

  async function handlePlace(place: SafePlace) {
    const body = t('places.proposal', { name: place.name, address: place.address })
    if (await send(body)) {
      setShowPlaces(false)
    }
  }

  async function handleBlockToggle(detail: ConversationDetail) {
    if (!detail.blockedByMe && !window.confirm(t('conversation.confirmBlock'))) return

    setBlockBusy(true)
    setBlockError(false)
    try {
      if (detail.blockedByMe) {
        await unblockUser(detail.otherId)
      } else {
        await blockUser(detail.otherId)
      }
      const fresh = await fetchConversation(id)
      setState({ id, detail: fresh })
    } catch {
      setBlockError(true)
    } finally {
      setBlockBusy(false)
    }
  }

  if (state?.id !== id) {
    return <main className="mx-auto max-w-3xl px-4 py-8">{t('conversation.loading')}</main>
  }

  const detail = state.detail
  if (state.error || !detail) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-red-600">{t('conversation.notFound')}</p>
        <Link to="/mensajes" className="mt-4 inline-block text-blue-600 hover:underline">
          {t('conversation.back')}
        </Link>
      </main>
    )
  }

  const myId = Number(user?.id)

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/mensajes" className="text-sm text-blue-600 hover:underline">
        {t('conversation.back')}
      </Link>

      <div className="mt-4 flex items-center gap-4">
        {detail.photoUrl && (
          <img src={detail.photoUrl} alt="" className="h-16 w-24 rounded-lg object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold">{detail.otherName}</h1>
          <Link to={`/autos/${detail.vehicleId}`} className="text-sm text-blue-600 hover:underline">
            {detail.vehicleTitle} · {t('conversation.viewCar')}
          </Link>
          {detail.vehicleStatus !== 'ACTIVE' && (
            <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-800">
              {t(`detail.status.${detail.vehicleStatus}`)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => handleBlockToggle(detail)}
          disabled={blockBusy}
          className="shrink-0 text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          {detail.blockedByMe ? t('conversation.unblock') : t('conversation.block')}
        </button>
      </div>
      {blockError && <p className="mt-2 text-sm text-red-600">{t('conversation.blockError')}</p>}

      <p className="mt-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-900">
        {t('conversation.safety')}{' '}
        <Link to="/lugares-seguros" className="font-medium underline">
          {t('conversation.seePlaces')}
        </Link>
      </p>

      <div className="mt-4 space-y-2">
        {detail.messages.length === 0 && (
          <p className="text-sm text-gray-500">{t('conversation.empty')}</p>
        )}
        {detail.messages.map((message) => {
          const mine = message.senderId === myId
          return (
            <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  mine ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-900'
                }`}
              >
                <p className="whitespace-pre-line break-words">{message.body}</p>
                <p className={`mt-1 text-xs ${mine ? 'text-blue-100' : 'text-gray-500'}`}>
                  {timeFormat.format(new Date(message.createdAt))}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {detail.canSend ? (
        <>
          <button
            type="button"
            onClick={() => setShowPlaces((value) => !value)}
            className="mt-4 text-sm font-medium text-blue-600 hover:underline"
          >
            {t('conversation.proposePlace')}
          </button>
          {showPlaces && <PlacePicker onSelect={handlePlace} onClose={() => setShowPlaces(false)} />}

          <form onSubmit={handleSend} className="mt-4 space-y-2">
            <textarea
              required
              rows={3}
              maxLength={1000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('conversation.placeholder')}
              className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2"
            />
            {sendError && <p className="text-sm text-red-600">{t('conversation.sendError')}</p>}
            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {sending ? t('conversation.sending') : t('conversation.send')}
            </button>
          </form>
        </>
      ) : (
        <p className="mt-4 rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
          {detail.blockedByMe ? t('conversation.youBlocked') : t('conversation.cannotSend')}
        </p>
      )}
    </main>
  )
}