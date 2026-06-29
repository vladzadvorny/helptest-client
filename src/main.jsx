import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'

import './style.css'

const apiUrl = import.meta.env.VITE_API_URL || 'https://api.helptest.ru'
const adminTokenKey = '@helptest/admin-token'

const errorMessages = {
  ADMIN_PASSWORD_NOT_CONFIGURED: 'Пароль админки не настроен на сервере',
  INVALID_ADMIN_PASSWORD: 'Неверный пароль',
}

const formatDate = (value) => {
  if (!value) {
    return '-'
  }

  return new Date(value).toLocaleString('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

const getErrorMessage = (error) => {
  return errorMessages[error?.message] || error?.message || 'Ошибка запроса'
}

const AppLink = ({ href, children, className, onNavigate }) => {
  const handleClick = (event) => {
    event.preventDefault()
    onNavigate(href)
  }

  return (
    <a className={className} href={href} onClick={handleClick}>
      {children}
    </a>
  )
}

const Shell = ({ children, path, onNavigate }) => {
  return (
    <>
      <header className="site-header">
        <AppLink className="brand" href="/" onNavigate={onNavigate}>
          <img src="/logo.svg" alt="" />
          <span>helptest</span>
        </AppLink>

        <nav aria-label="Основная навигация">
          <AppLink
            className={path === '/' ? 'is-active' : ''}
            href="/"
            onNavigate={onNavigate}
          >
            Главная
          </AppLink>
          <AppLink
            className={path === '/privacy' ? 'is-active' : ''}
            href="/privacy"
            onNavigate={onNavigate}
          >
            Privacy
          </AppLink>
          <AppLink
            className={path === '/admin' ? 'is-active' : ''}
            href="/admin"
            onNavigate={onNavigate}
          >
            Admin
          </AppLink>
        </nav>
      </header>

      {children}
    </>
  )
}

const Landing = ({ onNavigate }) => {
  return (
    <main>
      <section className="hero">
        <div className="hero__copy">
          <img className="hero__logo" src="/logo.svg" alt="" />
          <p className="eyebrow">Chrome extension + OCR backend</p>
          <h1>helptest</h1>
          <p className="lead">
            Сервис принимает выбранный пользователем фрагмент страницы,
            распознаёт текст через Yandex Vision OCR и возвращает ответ через
            DeepSeek.
          </p>
          <div className="actions">
            <button type="button" onClick={() => onNavigate('/admin')}>
              Открыть админку
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => onNavigate('/privacy')}
            >
              Privacy Policy
            </button>
          </div>
        </div>

        <div className="product-preview">
          <div className="preview-toolbar">
            <span />
            <strong>Requests</strong>
            <small>live</small>
          </div>
          <div className="preview-row">
            <span>29.06.26 12:20</span>
            <strong>OCR complete</strong>
            <em>2 credits</em>
          </div>
          <div className="preview-row">
            <span>29.06.26 12:18</span>
            <strong>Answer ready</strong>
            <em>2 credits</em>
          </div>
          <div className="preview-text">
            <b>Ответ</b>
            <p>Сопоставление вариантов выполнено по распознанному тексту.</p>
          </div>
        </div>
      </section>

      <section className="info-band">
        <div>
          <h2>Для модерации Chrome Web Store</h2>
          <p>
            Расширение запускает выбор области только после действия
            пользователя и не запрашивает постоянный доступ ко всем сайтам в
            manifest.
          </p>
        </div>
        <div>
          <h2>Для оператора</h2>
          <p>
            Админка показывает историю запросов, пользователя, стоимость,
            распознанный текст и ответ. Биллинг можно подключить следующим
            шагом.
          </p>
        </div>
      </section>
    </main>
  )
}

const Privacy = () => {
  return (
    <main className="document-page">
      <section className="document">
        <p className="eyebrow">Дата обновления: 29 июня 2026</p>
        <h1>Privacy Policy</h1>

        <h2>Какие данные обрабатываются</h2>
        <p>
          helptest обрабатывает имя, email, пароль для входа, выбранный
          пользователем фрагмент страницы в виде изображения, результат OCR,
          ответ модели, баланс и технические данные запроса: время захвата и
          размер выделенной области. Пароль хранится на сервере в виде хэша.
        </p>

        <h2>Какие данные не собираются расширением</h2>
        <p>
          Расширение не отправляет на сервер URL страницы, заголовок вкладки,
          историю браузера или содержимое страницы за пределами области,
          которую пользователь выделил вручную.
        </p>

        <h2>Зачем нужны данные</h2>
        <p>
          Изображение используется для распознавания задания, распознанный текст
          передаётся в модель для подготовки ответа, а история запросов нужна
          для поддержки пользователей и будущего биллинга.
        </p>

        <h2>Сторонние сервисы</h2>
        <p>
          Для распознавания изображений используется Yandex Vision OCR. Для
          подготовки ответа используется DeepSeek. В эти сервисы передаётся
          только содержимое, необходимое для обработки выбранного пользователем
          фрагмента.
        </p>

        <h2>Хранение</h2>
        <p>
          Загруженное изображение удаляется после обработки, если на сервере не
          включён отдельный debug-режим. В базе данных сохраняются email
          пользователя, распознанный текст, формулы, ответ, стоимость запроса,
          баланс после списания и техническая metadata запроса.
        </p>

        <h2>Контакты</h2>
        <p>
          По вопросам удаления данных и поддержки сервиса используйте контакт,
          указанный в карточке Chrome Web Store.
        </p>
      </section>
    </main>
  )
}

const AdminLogin = ({ onLogin }) => {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${apiUrl}/v1/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await response.json()

      if (!response.ok || data.error) {
        setError(getErrorMessage(data.error))

        return
      }

      localStorage.setItem(adminTokenKey, data.token)
      onLogin(data.token)
    } catch (_) {
      setError('Сервер админки недоступен')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-page">
      <section className="login-panel">
        <p className="eyebrow">Admin</p>
        <h1>Вход</h1>
        <form onSubmit={login}>
          <label htmlFor="admin-password">
            Пароль
            <input
              id="admin-password"
              type="password"
              value={password}
              onInput={(event) => setPassword(event.currentTarget.value)}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Проверка...' : 'Войти'}
          </button>
        </form>
      </section>
    </main>
  )
}

const RequestTable = ({ items }) => {
  if (!items.length) {
    return <p className="empty">Запросов пока нет.</p>
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Пользователь</th>
            <th>Ответ</th>
            <th>Стоимость</th>
            <th>OCR</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <span className="mono">#{item.id}</span>
                <br />
                {formatDate(item.createdAt)}
              </td>
              <td>
                <strong>{item.user.name || '-'}</strong>
                <br />
                <span>{item.user.email || '-'}</span>
              </td>
              <td>
                <strong>{item.solution?.answer || '-'}</strong>
                {item.solution?.explanation && (
                  <p>{item.solution.explanation}</p>
                )}
              </td>
              <td>
                {item.cost}
                <br />
                <span>баланс: {item.balanceAfter}</span>
              </td>
              <td>
                <details>
                  <summary>{item.engine || 'OCR'}</summary>
                  <pre>{item.assembledText || item.recognizedText || '-'}</pre>
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const Admin = () => {
  const [token, setToken] = useState(
    () => localStorage.getItem(adminTokenKey) || '',
  )
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const logout = () => {
    localStorage.removeItem(adminTokenKey)
    setToken('')
    setItems([])
    setTotal(0)
  }

  const loadRequests = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${apiUrl}/v1/admin/requests`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()

      if (response.status === 401) {
        logout()

        return
      }

      if (!response.ok || data.error) {
        setError(getErrorMessage(data.error))

        return
      }

      setItems(data.items || [])
      setTotal(data.total || 0)
    } catch (_) {
      setError('Не удалось загрузить запросы')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadRequests()
    }
  }, [token])

  if (!token) {
    return <AdminLogin onLogin={setToken} />
  }

  return (
    <main className="admin-page">
      <section className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Запросы</h1>
          <p>Всего записей: {total}</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="secondary" onClick={loadRequests}>
            {loading ? 'Обновление...' : 'Обновить'}
          </button>
          <button type="button" className="ghost" onClick={logout}>
            Выйти
          </button>
        </div>
      </section>

      {error && <p className="form-error">{error}</p>}
      <RequestTable items={items} />
    </main>
  )
}

const App = () => {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname)

    window.addEventListener('popstate', onPopState)

    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = (nextPath) => {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
  }

  const page = (() => {
    if (path === '/admin') {
      return <Admin />
    }

    if (path === '/privacy') {
      return <Privacy />
    }

    return <Landing onNavigate={navigate} />
  })()

  return (
    <Shell path={path} onNavigate={navigate}>
      {page}
    </Shell>
  )
}

render(<App />, document.getElementById('app'))
