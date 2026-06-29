import AppLink from './AppLink'

const Shell = ({ children, path, me, onNavigate }) => {
  const accountPath = me ? '/account' : '/auth'
  const isAccountActive = path === '/account' || path === '/auth'

  return (
    <>
      <header className="site-header">
        <AppLink className="brand" href="/" onNavigate={onNavigate}>
          <img src="/logo.svg" alt="" />
          <span>helptest</span>
        </AppLink>

        <nav aria-label="Основная навигация">
          <AppLink
            className={path === '/privacy' ? 'is-active' : ''}
            href="/privacy"
            onNavigate={onNavigate}
          >
            Privacy
          </AppLink>
          <AppLink
            className={isAccountActive ? 'is-active' : ''}
            href={accountPath}
            onNavigate={onNavigate}
          >
            {me ? 'Кабинет' : 'Вход'}
          </AppLink>
        </nav>
      </header>

      {children}
    </>
  )
}

export default Shell
