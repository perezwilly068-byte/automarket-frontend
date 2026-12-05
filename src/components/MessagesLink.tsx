import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchUnread } from '../api/messages'

export default function MessagesLink() {
  const { t } = useTranslation()
  const [count, setCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    function load() {
      fetchUnread()
        .then((result) => {
          if (!cancelled) setCount(result.count)
        })
        .catch(() => {
          // Keep the previous number if the request fails
        })
    }

    load()
    const timer = setInterval(load, 30000)
    window.addEventListener('messages-read', load)

    return () => {
      cancelled = true
      clearInterval(timer)
      window.removeEventListener('messages-read', load)
    }
  }, [])

  return (
    <Link to="/mensajes" className="font-medium text-blue-600 hover:underline">
      {t('nav.messages')}
      {count > 0 && (
        <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white">
          {count}
        </span>
      )}
    </Link>
  )
}