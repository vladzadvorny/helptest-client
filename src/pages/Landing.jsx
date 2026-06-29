const Landing = ({ me, onNavigate }) => {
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
            <button
              type="button"
              onClick={() => onNavigate(me ? '/account' : '/auth')}
            >
              {me ? 'Открыть кабинет' : 'Войти'}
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
          <h2>Для пользователя</h2>
          <p>
            Кабинет показывает историю запросов, стоимость списания,
            распознанный текст, ответ и баланс после каждого решения.
          </p>
        </div>
      </section>
    </main>
  )
}

export default Landing
