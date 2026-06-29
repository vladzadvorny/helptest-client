import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { useAtom } from 'jotai'

import Shell from './components/Shell'
import { storage } from './constants/storage'
import { meAtom } from './store/me'
import { agent } from './utils/agent'
import './style.css'

import Auth from './pages/Auth/Auth'
import Home from './pages/Home/Home'
import Landing from './pages/Landing'
import Privacy from './pages/Privacy'

const Loading = () => (
  <main>
    <section className="loading">Загрузка...</section>
  </main>
)

const App = () => {
  const [me, setMe] = useAtom(meAtom)
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname)

    window.addEventListener('popstate', onPopState)

    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem(storage.token)

    if (!token) {
      setMe(null)

      return
    }

    agent('/me')
      .then((data) => setMe(data?.me ?? null))
      .catch(() => setMe(null))
  }, [setMe])

  const navigate = (nextPath, replace = false) => {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', nextPath)
    setPath(nextPath)
  }

  const page = (() => {
    if (path === '/privacy') {
      return <Privacy />
    }

    if (path === '/auth') {
      if (me === undefined) {
        return <Loading />
      }

      return me ? (
        <Home me={me} />
      ) : (
        <Auth onSuccess={() => navigate('/account', true)} />
      )
    }

    if (path === '/account') {
      if (me === undefined) {
        return <Loading />
      }

      return me ? (
        <Home me={me} />
      ) : (
        <Auth onSuccess={() => navigate('/account', true)} />
      )
    }

    if (me === undefined) {
      return <Loading />
    }

    return <Landing me={me} onNavigate={navigate} />
  })()

  return (
    <Shell path={path} me={me} onNavigate={navigate}>
      {page}
    </Shell>
  )
}

render(<App />, document.getElementById('app'))
