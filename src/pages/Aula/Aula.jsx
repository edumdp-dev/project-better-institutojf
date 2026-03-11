import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Chatbot from '../../components/Chatbot/Chatbot'
import { LESSONS_DATA, SUBJECT_COLORS, DISCIPLINES_DATA } from '../../data/mockData'
import './Aula.css'

const MATERIAL_ICONS = {
  pdf: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="2" width="16" height="20" rx="2.5" stroke="var(--color-red)" strokeWidth="1.5"/>
      <path d="M8 12h8M8 15.5h5" stroke="var(--color-red)" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M12 2v5a1 1 0 001 1h5" stroke="var(--color-red)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  slides: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="3" width="20" height="14" rx="2.5" stroke="var(--accent)" strokeWidth="1.5"/>
      <path d="M12 17v4M8 21h8" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="12" cy="10" r="3" stroke="var(--accent)" strokeWidth="1.5"/>
    </svg>
  ),
  doc: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="2" width="16" height="20" rx="2.5" stroke="var(--primary)" strokeWidth="1.5"/>
      <path d="M8 7h8M8 11h8M8 15h5" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  spreadsheet: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="var(--color-green)" strokeWidth="1.5"/>
      <path d="M3 9h18M3 15h18M9 3v18M15 3v18" stroke="var(--color-green)" strokeWidth="1.5"/>
    </svg>
  ),
}

const MATERIAL_LABELS = {
  pdf: 'Documento PDF',
  slides: 'Apresentação',
  doc: 'Documento',
  spreadsheet: 'Planilha',
}

function Aula() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  
  const lessonDate = location.state?.date
  const todayDateObj = new Date()
  const ptMonths = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  const todayDateString = `${todayDateObj.getDate()} ${ptMonths[todayDateObj.getMonth()]}`

  const lesson = LESSONS_DATA[id]
  const [isClassified, setIsClassified] = useState(() => !!localStorage.getItem(`odette_rating_${id}`))
  const [ratingOpen, setRatingOpen] = useState(false)
  const [rating, setRating] = useState(() => Number(localStorage.getItem(`odette_rating_${id}`)) || 0)
  const [ratingText, setRatingText] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showExplosion, setShowExplosion] = useState(false)

  const disciplineEntry = Object.entries(DISCIPLINES_DATA).find(
    ([_, data]) => data.name === lesson?.subject
  )
  const disciplineId = disciplineEntry ? disciplineEntry[0] : null

  const goBack = () => {
    navigate(-1)
  }

  const handleConfirmRating = () => {
    if (rating > 0) {
      localStorage.setItem(`odette_rating_${id}`, rating)
      setIsClassified(true)
      if (rating === 5) {
        setShowExplosion(true)
        setTimeout(() => setShowExplosion(false), 2000)
      }
    }
    setRatingOpen(false)
  }

  const handleRemoveRating = () => {
    localStorage.removeItem(`odette_rating_${id}`)
    setIsClassified(false)
    setRating(0)
    setRatingOpen(false)
  }

  // If lesson doesn't exist → show "not yet defined" page
  const activeHeaderTab = location.state?.fromDiscipline ? 'disciplinas' : 'semana'

  if (!lesson) {
    return (
      <>
        <Header activeTab={activeHeaderTab} variant="discipline" disciplineName="Aula" disciplineColor="#9e9e9e" />
        <div className="page-content" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="aula-undefined" style={{ marginTop: 'var(--space-2xl)' }}>
              <div className="aula-undefined__icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.2">
                  <rect x="4" y="2" width="16" height="20" rx="2"/>
                  <line x1="8" y1="6" x2="16" y2="6"/>
                  <line x1="8" y1="10" x2="16" y2="10"/>
                  <line x1="8" y1="14" x2="12" y2="14"/>
                </svg>
              </div>
              <h2>Conteúdo ainda não foi definido</h2>
              <p>Este conteúdo ainda não está disponível. Volte mais tarde ou consulte seu professor.</p>
              <button onClick={goBack} className="aula-undefined__btn" style={{ marginTop: 'var(--space-md)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
                Voltar
              </button>
            </div>
          </div>
        </div>
      </>
    )
  }

  const subjectColor = SUBJECT_COLORS[lesson.subject] || '#26C281'

  return (
    <>
      <Header activeTab={activeHeaderTab} variant="default" />
      <div className="page-content" style={{ paddingTop: 0 }}>
        {/* Compact sub-header with back + breadcrumb */}
        <div className="aula-subheader" style={{ background: subjectColor }}>
          <button onClick={goBack} className="aula-subheader__back" style={{ color: 'white' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div className="aula-subheader__breadcrumb">
            <span className="aula-subheader__crumb" onClick={goBack}>{lesson.subject}</span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
            <span className="aula-subheader__crumb--current">Aula</span>
          </div>
        </div>

        {/* Sidebar toggle */}
        <button
          className={`aula-sidebar-toggle ${sidebarOpen ? 'aula-sidebar-toggle--open' : ''}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title="Menu lateral"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        {/* Sidebar */}
        {sidebarOpen && (
          <>
            <div className="aula-sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
            <div className="aula-sidebar">
              <div className="aula-sidebar__header">
                <h3>Navegação</h3>
                <button onClick={() => setSidebarOpen(false)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
              <nav className="aula-sidebar__nav">
                <Link to="/" className="aula-sidebar__link">Minha Semana</Link>
                <Link to="/disciplinas" className="aula-sidebar__link">Disciplinas</Link>
                <Link to={`/disciplina/${disciplineId || 4}`} className="aula-sidebar__link">Conteúdos — {lesson.subject}</Link>
              </nav>
            </div>
          </>
        )}

        <div className="container">
          {/* Hero card with lesson info */}
          <div className="aula-hero" style={{ '--subject-color': subjectColor }}>
            <div className="aula-hero__content">
              <div className="aula-hero__meta">
                <span className="aula-hero__badge" style={{ background: subjectColor }}>
                  {lesson.subject}
                </span>
                {lesson.time && (
                  <span className="aula-hero__time">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <polyline points="12 6 12 12 16 14"/>
                    </svg>
                    {lesson.time}
                  </span>
                )}
              </div>
              <h1 className="aula-hero__title">{lesson.title}</h1>
              <div className="aula-hero__teacher">
                <div className="aula-hero__teacher-avatar" style={{ background: subjectColor }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <span>{lesson.teacher}</span>
              </div>
            </div>
            <div className="aula-hero__actions">
              {showExplosion && createPortal(
                <div className="odette-star-explosion">
                  {[...Array(5)].map((_, i) => <div key={i} className="odette-star-explosion__particle">★</div>)}
                </div>,
                document.body
              )}
              <div className="aula-classify-wrapper" style={{ position: 'relative', display: 'flex', gap: '8px' }}>
                <button
                  className={`aula-classify-btn ${isClassified ? 'aula-classify-btn--done' : ''}`}
                  onClick={() => setRatingOpen(!ratingOpen)}
                  style={{ '--subject-color': subjectColor }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill={isClassified ? 'var(--secondary)' : subjectColor} />
                    <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {isClassified ? `Avaliação Registrada (${rating} ⭐)` : 'Classificar'}
                </button>
                <button
                  className="aula-classify-btn"
                  onClick={() => navigate(`/disciplina/${disciplineId || 4}`, { state: { tab: 'caderno' } })}
                  title="Abrir o Caderno desta Disciplina"
                  style={{ '--subject-color': subjectColor }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                  Caderno
                </button>
              </div>
            </div>
          </div>

          {ratingOpen && createPortal(
            <div className="odette-rating-overlay">
              <div className="odette-rating-modal">
                <div className="odette-rating-modal__header">
                  <div className="odette-rating-modal__meta">
                    <span className="odette-rating-modal__badge" style={{ background: subjectColor }}>
                      {lesson.subject}
                    </span>
                    <h4 className="odette-rating-modal__title">{lesson.title}</h4>
                    <div className="odette-rating-modal__details">
                      <div className="odette-rating-modal__detail-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                        </svg>
                        <span>{lesson.teacher}</span>
                      </div>
                      <div className="odette-rating-modal__detail-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                        </svg>
                        <span>{lesson.time}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setRatingOpen(false)} className="odette-rating-modal__close">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
                <div className="odette-rating-modal__body">
                  {lessonDate && lessonDate !== todayDateString ? (
                    <div className="odette-rating-blocked" style={{ textAlign: 'center', padding: '24px 0' }}>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                        <line x1="16" y1="2" x2="16" y2="6"/>
                        <line x1="8" y1="2" x2="8" y2="6"/>
                        <line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      <h4 style={{ margin: '16px 0 8px', fontSize: '18px', color: 'var(--text-primary)' }}>Avaliação Indisponível</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.5' }}>Você só pode classificar esta aula no dia atual de sua exibição ({lessonDate}).</p>
                    </div>
                  ) : (
                    <>
                      <div className="odette-rating-stars">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button 
                            key={star} 
                            onClick={() => setRating(star)} 
                            className={`odette-rating-star ${star <= rating ? 'active' : ''}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <textarea 
                        placeholder="Deixe um comentário sobre a aula... (opcional)" 
                        value={ratingText} 
                        onChange={(e) => setRatingText(e.target.value)}
                        className="odette-rating-modal__textarea"
                      />
                      <div className="odette-rating-modal__actions">
                        <button 
                          disabled={rating === 0}
                          onClick={handleConfirmRating}
                          className="odette-rating-modal__btn odette-rating-modal__btn--submit"
                        >
                          Confirmar Avaliação
                        </button>
                        {isClassified && (
                          <button 
                            onClick={handleRemoveRating}
                            className="odette-rating-modal__btn odette-rating-modal__btn--remove"
                          >
                            Remover Avaliação
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}

          {/* Materials section */}
          <div className="aula-materials">
            <div className="aula-materials__header">
              <h3 className="aula-materials__title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                Materiais da aula
              </h3>
              <span className="aula-materials__count">{lesson.materials.length} {lesson.materials.length === 1 ? 'arquivo' : 'arquivos'}</span>
            </div>
            {lesson.materials.length > 0 ? (
              <div className="aula-materials__grid">
                {lesson.materials.map((mat, idx) => (
                  <button key={idx} className="aula-material-card" onClick={() => alert(`Abrindo: ${mat.name}`)}>
                    <div className="aula-material-card__icon">
                      {MATERIAL_ICONS[mat.type] || MATERIAL_ICONS.doc}
                    </div>
                    <div className="aula-material-card__info">
                      <span className="aula-material-card__name">{mat.name}</span>
                      <span className="aula-material-card__type">{MATERIAL_LABELS[mat.type] || mat.type.toUpperCase()}</span>
                    </div>
                    <div className="aula-material-card__action">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="aula-materials__empty">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1">
                  <rect x="4" y="2" width="16" height="20" rx="2"/>
                  <path d="M9.5 11.5l5 5m-5 0l5-5" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <p>Nenhum material disponível para esta aula ainda.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default Aula
