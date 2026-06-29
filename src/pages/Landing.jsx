import { useEffect, useRef, useState } from 'preact/hooks'
import './Landing.css'

const faqItems = [
  {
    id: 'subjects',
    q: 'Какие предметы поддерживает?',
    a: 'Любые, где задание или вопрос теста можно прочитать на экране — от математики до истории и иностранных языков.',
  },
  {
    id: 'typing',
    q: 'Нужно ли перепечатывать задания из теста?',
    a: 'Нет. Просто выдели область теста или конкретного задания — AI сам считает текст с экрана и найдёт решение.',
  },
  {
    id: 'where',
    q: 'Где работает helptest?',
    a: 'В браузере Chrome поверх любой страницы: учебные платформы, онлайн-курсы, тесты, электронные учебники и PDF-документы.',
  },
  {
    id: 'pricing',
    q: 'Это платно?',
    a: 'При регистрации ты получаешь 10 бесплатных попыток. Далее можно пополнять баланс, приобретая пакеты попыток по мере необходимости.',
  },
  {
    id: 'privacy',
    q: 'Что с моими данными?',
    a: 'Мы обрабатываем только тот фрагмент страницы, который ты выделил вручную. Расширение не собирает историю посещений и не отправляет личные данные. Подробности — в нашей Privacy Policy.',
  },
  {
    id: 'accuracy',
    q: 'Насколько точны ответы?',
    a: 'AI даёт точный ответ и подробное объяснение логики решения. Это отличный инструмент для самопроверки и разбора сложных тем, но финальное решение всегда остаётся за тобой.',
  },
]

const audienceTabs = [
  { id: 'school', label: '🏫 Школьникам' },
  { id: 'student', label: '🎓 Студентам' },
  { id: 'courses', label: '💻 Онлайн-курсы' },
  { id: 'self', label: '📖 Самообразование' },
]

const audienceTabIds = audienceTabs.map((tab) => tab.id)

const tabContents = {
  school: {
    title: 'Школьникам',
    desc: 'Быстрая подготовка домашних заданий, самостоятельных работ, тестов и ОГЭ/ЕГЭ. Разбирай сложные задачи без репетиторов.',
    points: [
      'Помощь с любыми предметами',
      'Пошаговый разбор сложных формул',
      'Проверка себя перед отправкой учителю',
    ],
    qPlaceholder:
      'Найдите площадь треугольника с высотой 5 см и основанием 8 см.',
    aPlaceholder:
      'Ответ: 20 см². Формула: S = 1/2 * a * h. S = 1/2 * 8 * 5 = 20.',
  },
  student: {
    title: 'Студентам',
    desc: 'Тесты, зачёты, онлайн-курсы и подготовка к сессии. Не зависай на сложных заданиях в тестах — двигайся по программе быстрее.',
    points: [
      'Экономия времени на рутинных тестах',
      'Подготовка к сессии в сжатые сроки',
      'Разбор узкоспециализированных тем',
    ],
    qPlaceholder:
      'Какое из определений наиболее точно описывает понятие трансакционного анализа?',
    aPlaceholder:
      'Ответ: Психологическая модель, анализирующая поведение людей индивидуально и в группах.',
  },
  courses: {
    title: 'Слушателям онлайн-курсов',
    desc: 'Прохождение тестов, сертификаций и профессиональной переподготовки. Справляйся со спорными заданиями и сложными терминами.',
    points: [
      'Быстрое закрытие промежуточных модулей',
      'Разбор кейсов из реальной практики',
      'Уверенная подготовка к финальной сертификации',
    ],
    qPlaceholder:
      'Какая модель жизненного цикла ПО предполагает выполнение этапов строго последовательно?',
    aPlaceholder:
      'Ответ: Каскадная модель (Waterfall). Каждый этап начинается только после завершения предыдущего.',
  },
  self: {
    title: 'Тем, кто учится сам',
    desc: 'Изучаешь программирование, дизайн или маркетинг самостоятельно? Любой непонятный тест или скриншот с экрана можно разобрать с ИИ в один клик.',
    points: [
      'Работа поверх любой веб-страницы',
      'Интерактивный помощник 24/7',
      'Обучение в собственном комфортном темпе',
    ],
    qPlaceholder:
      'Какая временная сложность поиска в сбалансированном бинарном дереве поиска?',
    aPlaceholder:
      'Ответ: O(log n). На каждом шаге мы отсекаем половину оставшихся элементов.',
  },
}

const Landing = ({ me, onNavigate }) => {
  const [activeTab, setActiveTab] = useState('school')
  const [activeFaq, setActiveFaq] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const modalRef = useRef(null)
  const modalCloseRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    if (!isModalOpen) {
      return
    }

    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modalCloseRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false)
        return
      }

      if (event.key !== 'Tab') {
        return
      }

      const focusableElements = Array.from(
        modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => !element.disabled)

      if (focusableElements.length === 0) {
        return
      }

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
        return
      }

      if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousBodyOverflow
      previousFocusRef.current?.focus?.()
    }
  }, [isModalOpen])

  const toggleFaq = (id) => {
    setActiveFaq(activeFaq === id ? null : id)
  }

  const handleScrollToHow = (e) => {
    e.preventDefault()
    const element = document.getElementById('how-it-works')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const openInstallModal = () => {
    previousFocusRef.current = document.activeElement
    setIsModalOpen(true)
  }

  const closeInstallModal = () => {
    setIsModalOpen(false)
  }

  const handleTabKeyDown = (event) => {
    const currentIndex = audienceTabIds.indexOf(activeTab)
    let nextIndex = currentIndex

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % audienceTabIds.length
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex =
        (currentIndex - 1 + audienceTabIds.length) % audienceTabIds.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = audienceTabIds.length - 1
    } else {
      return
    }

    event.preventDefault()

    const nextTab = audienceTabIds[nextIndex]
    setActiveTab(nextTab)
    requestAnimationFrame(() => {
      document.getElementById(`audience-tab-${nextTab}`)?.focus()
    })
  }

  return (
    <main className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-copy">
            <div className="eyebrow">
              <span>🤖</span> Умный AI-помощник в учёбе
            </div>
            <h1>
              Скриншот теста&nbsp;→ <br />
              <span className="gradient-text">ответ с объяснением</span>
            </h1>
            <p className="lead">
              helptest распознаёт задания и вопросы теста прямо на экране, сразу
              даёт ответ с пояснением и помогает быстрее проходить учебные
              проверки.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={openInstallModal}
              >
                <svg
                  className="chrome-icon"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  role="img"
                  aria-label="Google Chrome"
                >
                  <title>Логотип Google Chrome</title>
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12zm0-9.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2zm0 1.2a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z" />
                </svg>
                Установить расширение
              </button>
              <button
                type="button"
                className="secondary btn-secondary"
                onClick={handleScrollToHow}
              >
                Как это работает
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="demo-window">
              <div className="demo-header">
                <span className="demo-dot" />
                <span className="demo-dot" />
                <span className="demo-dot" />
                <div className="demo-address">
                  https://platform.study-online.ru/test/math
                </div>
              </div>
              <div className="demo-content">
                <div className="demo-mock-question">
                  <h4>Математика</h4>
                  <p>
                    Найдите площадь треугольника с высотой 5 см и основанием 8
                    см.
                  </p>
                  <div className="demo-options">
                    <div className="demo-option">
                      <strong>А</strong> 20 см²
                    </div>
                    <div className="demo-option">
                      <strong>Б</strong> 40 см²
                    </div>
                    <div className="demo-option">
                      <strong>В</strong> 10 см²
                    </div>
                  </div>
                </div>

                <div className="demo-selection-box">
                  <div className="demo-scanner-line" />
                </div>
                <div className="demo-cursor" />

                <div className="demo-response-popup">
                  <div className="demo-response-header">
                    <p className="demo-response-title">Правильный ответ</p>
                  </div>
                  <div className="demo-response-body">
                    <section className="demo-response-block">
                      <strong className="demo-response-label">Ответ</strong>
                      <div className="demo-response-text demo-response-text--answer">
                        А (20 см²)
                      </div>
                    </section>
                    <section className="demo-response-block">
                      <strong className="demo-response-label">
                        Объяснение
                      </strong>
                      <div className="demo-response-text">
                        Площадь треугольника рассчитывается по формуле S = ½ × a
                        × h. Подставляем значения: S = ½ × 8 × 5 = 20 см².
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="landing-section landing-section--white">
        <div className="problem-card">
          <div className="problem-text">
            <h3>Застреваешь на тестах и сложных заданиях?</h3>
            <p>
              Когда учишься, постоянно сталкиваешься с непонятными
              формулировками в тестах. Гуглить долго: нужно перепечатывать
              задание вручную, отсеивать воду и рекламу, искать правильный ответ
              на форумах. Время уходит, мотивация падает.
            </p>
          </div>
          <div className="problem-badges">
            <div className="problem-badge">
              ❌ Долгий ручной поиск ответов в Google
            </div>
            <div className="problem-badge">
              ❌ Бесконечное копирование текстов
            </div>
            <div className="problem-badge">
              ❌ Сухие ответы без объяснения логики
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="landing-section landing-section--light"
      >
        <div className="section-header">
          <h2 className="section-title">Всего 3 простых шага</h2>
          <p className="section-subtitle">
            helptest убирает все лишние действия между тестом на экране и
            готовым решением с объяснением.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <div className="step-icon">📸</div>
            <h3>Выдели область с тестом</h3>
            <p>
              Нажми на иконку расширения в браузере или используй быстрые
              клавиши, затем выдели рамкой нужное задание или варианты ответа.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>
            <div className="step-icon">🧠</div>
            <h3>AI считывает и понимает</h3>
            <p>
              Нейросеть мгновенно распознаёт текст теста, анализирует контекст и
              варианты ответа, подбирая верное решение.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>
            <div className="step-icon">💡</div>
            <h3>Получи ответ с объяснением</h3>
            <p>
              Через пару секунд во всплывающем окне появится точный ответ и
              пошаговое разъяснение. Проходи тесты и понимай материал.
            </p>
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="landing-section landing-section--white">
        <div className="section-header">
          <h2 className="section-title">Главные преимущества</h2>
          <p className="section-subtitle">
            helptest создан для того, чтобы делать твою учёбу легче, быстрее и
            продуктивнее.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">⚡</div>
            <div className="feature-info">
              <h3>Мгновенный результат</h3>
              <p>
                Решение и объяснение появляются на экране всего за 2-3 секунды.
              </p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">🖱️</div>
            <div className="feature-info">
              <h3>Без лишнего копипаста</h3>
              <p>
                Не нужно ничего перепечатывать. Просто выдели тест или задание
                мышкой.
              </p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">🧠</div>
            <div className="feature-info">
              <h3>Полноценное объяснение</h3>
              <p>
                AI подробно расписывает логику решения, чтобы ты понял тему.
              </p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">🌐</div>
            <div className="feature-info">
              <h3>Всегда под рукой</h3>
              <p>
                Расширение для Chrome работает поверх абсолютно любых сайтов.
              </p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">📚</div>
            <div className="feature-info">
              <h3>Любые предметы</h3>
              <p>
                Одинаково хорошо решает как точные науки, так и гуманитарные
                тесты.
              </p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">🔒</div>
            <div className="feature-info">
              <h3>Безопасность данных</h3>
              <p>
                Обрабатывается исключительно та область экрана, которую ты
                выделил.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Audience / Scenarios Section */}
      <section className="landing-section landing-section--gradient">
        <div className="section-header">
          <h2 className="section-title">Помощник в любой ситуации</h2>
          <p className="section-subtitle">
            Независимо от того, где и чему ты учишься, helptest подстроится под
            твои задачи.
          </p>
        </div>

        <div className="audience-tabs">
          <div
            className="tabs-nav"
            role="tablist"
            aria-label="Сценарии использования"
          >
            {audienceTabs.map((tab) => (
              <button
                key={tab.id}
                id={`audience-tab-${tab.id}`}
                type="button"
                className={`tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`audience-panel-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={handleTabKeyDown}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {audienceTabs.map((tab) => {
            const content = tabContents[tab.id]

            return (
              <div
                key={tab.id}
                id={`audience-panel-${tab.id}`}
                className="tab-content"
                role="tabpanel"
                aria-labelledby={`audience-tab-${tab.id}`}
                hidden={activeTab !== tab.id}
              >
                <div className="tab-text">
                  <h3>{content.title}</h3>
                  <p>{content.desc}</p>
                  <div className="tab-list">
                    {content.points.map((point) => (
                      <div key={point} className="tab-list-item">
                        <span className="tab-list-icon">✓</span>
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="tab-illustration">
                  <div className="ill-dialog-line ill-dialog-line--question">
                    <strong>Задание:</strong> {content.qPlaceholder}
                  </div>
                  <div className="ill-dialog-line ill-dialog-line--answer">
                    <strong>Ответ AI:</strong> {content.aPlaceholder}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Stats Section */}
      <section className="landing-section landing-section--white">
        <div className="stats-container">
          <div className="stat-item">
            <div className="stat-number">10 000+</div>
            <div className="stat-label">Пользователей</div>
            <div className="stat-desc">уже учатся быстрее с helptest</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">500k+</div>
            <div className="stat-label">Разобранных заданий</div>
            <div className="stat-desc">распознано и подробно разобрано</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">98.4%</div>
            <div className="stat-label">Точность ИИ</div>
            <div className="stat-desc">
              высокое качество распознавания и ответов
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="landing-section landing-section--light">
        <div className="section-header">
          <h2 className="section-title">Тарифы</h2>
          <p className="section-subtitle">
            Начни бесплатно, чтобы оценить все преимущества, а затем выбирай
            пакеты по необходимости.
          </p>
        </div>

        <div className="pricing-grid">
          <div className="pricing-card">
            <div className="pricing-header">
              <h3>Бесплатный старт</h3>
              <p className="pricing-desc">
                Попробуй сервис в действии прямо сейчас
              </p>
            </div>
            <div className="pricing-price">
              <span className="price-num">0 ₽</span>
              <span className="price-period">/ навсегда</span>
            </div>
            <div className="pricing-features">
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> 10 бесплатных
                запросов при регистрации
              </div>
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> Доступ ко всем
                предметам и темам
              </div>
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> Подробные
                объяснения решений
              </div>
            </div>
            <button
              type="button"
              className="secondary"
              onClick={() => onNavigate(me ? '/account' : '/auth')}
            >
              {me ? 'В личный кабинет' : 'Зарегистрироваться'}
            </button>
          </div>

          <div className="pricing-card pricing-card--popular">
            <span className="pricing-badge">Выгодно</span>
            <div className="pricing-header">
              <h3>Пакет «Профи»</h3>
              <p className="pricing-desc">
                Для регулярного использования в учёбе
              </p>
            </div>
            <div className="pricing-price">
              <span className="price-num">от 199 ₽</span>
              <span className="price-period">/ пакеты попыток</span>
            </div>
            <div className="pricing-features">
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> Пакеты от 100
                запросов
              </div>
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> Приоритетная
                скорость обработки ИИ
              </div>
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> Полноценный
                разбор формул и текстов
              </div>
              <div className="pricing-feature">
                <span className="pricing-feature-check">✓</span> Попытки не
                сгорают в конце месяца
              </div>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate(me ? '/account' : '/auth')}
            >
              {me ? 'Пополнить баланс' : 'Начать обучение'}
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="landing-section landing-section--white">
        <div className="section-header">
          <h2 className="section-title">Часто задаваемые вопросы</h2>
          <p className="section-subtitle">
            Отвечаем на популярные вопросы и сомнения.
          </p>
        </div>

        <div className="faq-container">
          {faqItems.map((item) => (
            <div
              key={item.id}
              className={`faq-item ${activeFaq === item.id ? 'is-open' : ''}`}
            >
              <button
                id={`faq-question-${item.id}`}
                type="button"
                className="faq-question-btn"
                aria-expanded={activeFaq === item.id}
                aria-controls={`faq-answer-${item.id}`}
                onClick={() => toggleFaq(item.id)}
              >
                <span>{item.q}</span>
                <span className="faq-icon">+</span>
              </button>
              <section
                id={`faq-answer-${item.id}`}
                className="faq-answer"
                aria-labelledby={`faq-question-${item.id}`}
                aria-hidden={activeFaq !== item.id}
              >
                <p>{item.a}</p>
              </section>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="final-cta">
        <div className="final-cta-content">
          <h2>Готов учиться быстрее и проще?</h2>
          <p>
            Установи helptest в свой браузер и проходи учебные тесты быстрее.
            Понимай материал с первого взгляда с помощью искусственного
            интеллекта.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={openInstallModal}
            >
              <svg
                className="chrome-icon"
                viewBox="0 0 24 24"
                fill="currentColor"
                role="img"
                aria-label="Google Chrome"
              >
                <title>Логотип Google Chrome</title>
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12zm0-9.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2zm0 1.2a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z" />
              </svg>
              Установить расширение
            </button>
            <button
              type="button"
              className="secondary btn-secondary"
              onClick={() => onNavigate(me ? '/account' : '/auth')}
            >
              {me ? 'В личный кабинет' : 'Личный кабинет'}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        <div className="footer-container">
          <div className="footer-left">
            <img className="footer-logo" src="/logo.svg" alt="helptest logo" />
            <span>
              © {new Date().getFullYear()} helptest. Все права защищены.
            </span>
          </div>
          <div className="footer-right">
            <a
              href="/privacy"
              className="footer-link"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('/privacy')
              }}
            >
              Privacy Policy
            </a>
            <span className="footer-link">Контакты: support@helptest.ru</span>
          </div>
        </div>
      </footer>

      {/* Chrome Extension Install Modal */}
      {isModalOpen && (
        <div className="modal-container">
          <button
            type="button"
            className="modal-overlay"
            tabIndex={-1}
            onClick={closeInstallModal}
            aria-label="Закрыть модальное окно"
          />
          <div
            className="modal-window"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-modal-title"
            aria-describedby="install-modal-desc install-modal-note"
          >
            <div className="modal-header">
              <div className="modal-logo-area">
                <img className="modal-logo" src="/logo.svg" alt="helptest" />
                <span className="modal-title">helptest</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                ref={modalCloseRef}
                onClick={closeInstallModal}
                aria-label="Закрыть"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <h3 id="install-modal-title">
                Расширение готовится к публикации
              </h3>
              <p id="install-modal-desc">
                helptest для Google Chrome в данный момент проходит модерацию в
                Chrome Web Store и станет доступно для установки в ближайшие
                дни.
              </p>
              <p id="install-modal-note">
                Зарегистрируйся в личном кабинете уже сейчас, чтобы получить 10
                бесплатных попыток на старте и первыми узнать о выходе
                расширения!
              </p>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    closeInstallModal()
                    onNavigate(me ? '/account' : '/auth')
                  }}
                >
                  {me ? 'Открыть личный кабинет' : 'Создать аккаунт'}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={closeInstallModal}
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Landing
