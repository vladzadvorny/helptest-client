import { useEffect, useState } from 'preact/hooks'
import { useSetAtom } from 'jotai'

import { storage } from '../../constants/storage'
import { meAtom } from '../../store/me'
import { agent } from '../../utils/agent'
import './Home.css'

const RefreshIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M21 12a9 9 0 0 1-15.1 6.6L3 16"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <path
      d="M3 16v5h5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <path
      d="M3 12a9 9 0 0 1 15.1-6.6L21 8"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <path
      d="M21 3v5h-5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
)

const CreditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
    <path
      d="M9 12h6M12 9v6"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
    />
  </svg>
)

const REQUESTS_LIMIT = 10

const formatDate = (value) => {
  if (!value) {
    return '-'
  }

  return new Date(value).toLocaleString('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

const getAnswer = (item) => {
  return item.solution?.answer || '-'
}

const getDetails = (item) => {
  return item.assembledText || item.recognizedText || '-'
}

const RequestsTable = ({ items }) => {
  if (!items.length) {
    return <p className="requests-empty">Запросов пока нет.</p>
  }

  return (
    <div className="requests-table-wrap">
      <table className="requests-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Ответ</th>
            <th>OCR</th>
            <th>Списано</th>
            <th>Дата</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <span className="mono">#{item.id}</span>
              </td>
              <td>
                <strong>{getAnswer(item)}</strong>
                {item.solution?.explanation && (
                  <p>{item.solution.explanation}</p>
                )}
              </td>
              <td className="ocr-text">{getDetails(item)}</td>
              <td>
                <span className="credit-value">
                  <CreditIcon />
                  {item.cost}
                </span>
              </td>
              <td>{formatDate(item.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const Home = ({ me }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [requests, setRequests] = useState([])
  const [requestsTotal, setRequestsTotal] = useState(0)
  const [requestsOffset, setRequestsOffset] = useState(0)
  const [requestsLoading, setRequestsLoading] = useState(false)
  const [requestsError, setRequestsError] = useState('')

  const setMe = useSetAtom(meAtom)

  const refresh = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await agent('/me')
      setMe(data?.me ?? null)
    } catch (_) {
      setError('Не удалось обновить профиль')
    } finally {
      setLoading(false)
    }
  }

  const loadRequests = async (offset = requestsOffset) => {
    setRequestsLoading(true)
    setRequestsError('')

    try {
      const data = await agent(
        `/me/requests?limit=${REQUESTS_LIMIT}&offset=${offset}`,
      )

      setRequests(data.items || [])
      setRequestsTotal(data.total || 0)
      setRequestsOffset(offset)
    } catch (_) {
      setRequestsError('Не удалось загрузить запросы')
    } finally {
      setRequestsLoading(false)
    }
  }

  useEffect(() => {
    loadRequests(0)
  }, [])

  const logout = () => {
    if (!window.confirm('Вы точно хотите выйти?')) {
      return
    }

    localStorage.removeItem(storage.token)
    setMe(null)
  }

  return (
    <main className="account-page">
      <section id="home" className="account-panel">
        <header className="home-header">
          <p>helptest</p>

          <div className="profile-row">
            <span>
              <h1>{me.name}</h1>
              <small>{me.email}</small>
            </span>

            <button
              type="button"
              className="icon-button"
              title="Обновить профиль"
              aria-label="Обновить профиль"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshIcon />
            </button>
          </div>

          <div className="profile-grid">
            <div className="metric">
              <span>Баланс</span>
              <strong className="credit-value credit-value-large">
                <CreditIcon />
                {me.balance ?? 0}
              </strong>
            </div>
            <div className="metric">
              <span>ID</span>
              <strong>{me.id}</strong>
            </div>
          </div>
        </header>

        {error && <p className="home-error">{error}</p>}

        <section className="requests-section">
          <div className="requests-head">
            <div>
              <h2>Requests</h2>
              <p>Всего: {requestsTotal}</p>
            </div>
            <button
              type="button"
              className="secondary"
              onClick={() => loadRequests(requestsOffset)}
              disabled={requestsLoading}
            >
              {requestsLoading ? 'Загрузка...' : 'Обновить'}
            </button>
          </div>

          {requestsError && <p className="home-error">{requestsError}</p>}
          <RequestsTable items={requests} />

          <div className="pagination">
            <button
              type="button"
              className="secondary"
              disabled={requestsLoading || requestsOffset === 0}
              onClick={() =>
                loadRequests(Math.max(requestsOffset - REQUESTS_LIMIT, 0))
              }
            >
              Назад
            </button>
            <span>
              {requestsTotal
                ? `${requestsOffset + 1}-${Math.min(
                    requestsOffset + REQUESTS_LIMIT,
                    requestsTotal,
                  )}`
                : '0'}
            </span>
            <button
              type="button"
              className="secondary"
              disabled={
                requestsLoading ||
                requestsOffset + REQUESTS_LIMIT >= requestsTotal
              }
              onClick={() => loadRequests(requestsOffset + REQUESTS_LIMIT)}
            >
              Вперёд
            </button>
          </div>
        </section>

        <footer className="account-footer">
          <button type="button" className="logout-link" onClick={logout}>
            Выйти
          </button>
        </footer>
      </section>
    </main>
  )
}

export default Home
