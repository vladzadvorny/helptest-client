import { useState } from 'preact/hooks'
import { useSetAtom } from 'jotai'

import { storage } from '../../constants/storage'
import { meAtom } from '../../store/me'
import { agent } from '../../utils/agent'
import { getErrorMessage, UNKNOWN_ERROR } from '../../utils/errors'
import './Auth.css'

const Auth = ({ onSuccess }) => {
  const [viewMode, setViewMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')

  const isLogin = viewMode === 'login'
  const isRegister = viewMode === 'register'

  const setMe = useSetAtom(meAtom)

  const hasFieldError = (field) => {
    return !!error?.fields?.includes(field)
  }

  const changeMode = (mode) => {
    setViewMode(mode)
    setError(null)
    setPassword('')
    setPasswordConfirm('')
  }

  const send = async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await agent('/auth/local', {
        method: isRegister ? 'PUT' : 'POST',
        body: { email, name, password, passwordConfirm },
      })

      if (data.error) {
        setError(data.error)

        return
      }

      localStorage.setItem(storage.token, data.token)
      setMe(data.me)
      onSuccess?.()
    } catch (_) {
      setError(UNKNOWN_ERROR)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section id="auth" className="auth-panel">
        <header>
          <p>helptest</p>
          <h1>{isRegister ? 'Регистрация' : 'Вход'}</h1>
        </header>

        <form onSubmit={(event) => event.preventDefault()}>
          <fieldset disabled={loading}>
            <label htmlFor="email">
              Емейл
              <input
                id="email"
                type="email"
                value={email}
                aria-invalid={hasFieldError('email') ? 'true' : undefined}
                onInput={(event) => setEmail(event.currentTarget.value)}
                onFocus={() => setError(null)}
              />
            </label>

            {isRegister && (
              <label htmlFor="name">
                Имя
                <input
                  id="name"
                  type="text"
                  value={name}
                  aria-invalid={hasFieldError('name') ? 'true' : undefined}
                  onInput={(event) => setName(event.currentTarget.value)}
                  onFocus={() => setError(null)}
                />
              </label>
            )}

            <label htmlFor="password">
              Пароль
              <input
                id="password"
                type="password"
                value={password}
                aria-invalid={hasFieldError('password') ? 'true' : undefined}
                onInput={(event) => setPassword(event.currentTarget.value)}
                onFocus={() => setError(null)}
              />
            </label>

            {isRegister && (
              <label htmlFor="passwordConfirm">
                Повторите пароль
                <input
                  id="passwordConfirm"
                  type="password"
                  value={passwordConfirm}
                  aria-invalid={
                    hasFieldError('passwordConfirm') ? 'true' : undefined
                  }
                  onInput={(event) =>
                    setPasswordConfirm(event.currentTarget.value)
                  }
                  onFocus={() => setError(null)}
                />
              </label>
            )}
          </fieldset>

          {error && <p className="feedback">{getErrorMessage(error)}</p>}

          <button type="submit" disabled={loading} onClick={send}>
            {loading
              ? 'Подождите...'
              : isRegister
                ? 'Зарегистрироваться'
                : 'Войти'}
          </button>
        </form>

        <footer>
          {isLogin ? (
            <button
              type="button"
              className="link"
              onClick={() => changeMode('register')}
            >
              Зарегистрироваться
            </button>
          ) : (
            <button
              type="button"
              className="link"
              onClick={() => changeMode('login')}
            >
              У меня есть аккаунт
            </button>
          )}
        </footer>
      </section>
    </main>
  )
}

export default Auth
