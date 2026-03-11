import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import './MinhaSemana.css'

const getCurrentWeekDates = (offsetWeeks = 0) => {
  const current = new Date()
  const dayOfWeek = current.getDay() // 0=Sun, 1=Mon, etc.
  const dist = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(current)
  monday.setDate(current.getDate() + dist + (offsetWeeks * 7))
  
  const dates = []
  const ptMonths = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  for (let i = 0; i < 4; i++) { // Only 4 days (Mon-Thu)
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    dates.push(`${d.getDate()} ${ptMonths[d.getMonth()]}`)
  }
  return dates
}



// Calendar events per month — key format: "YYYY-MM"
const ALL_CALENDAR_EVENTS = {
  '2026-02': {
    5: [{ title: 'Feriado — Carnaval', type: 'holiday' }],
    23: [{ title: 'Início das Aulas', type: 'info' }],
    28: [{ title: 'Reunião de Pais', type: 'meeting' }],
  },
  '2026-03': {
    10: [{ title: 'Prova de Matemática', type: 'exam' }],
    13: [{ title: 'Entrega — Projeto de Ciências', type: 'assignment' }],
    21: [{ title: 'Feriado — Outono', type: 'holiday' }],
    28: [{ title: 'Simulado Nacional', type: 'exam' }],
    31: [{ title: 'Feira de Profissões', type: 'info' }],
  },
  '2026-04': {
    3: [{ title: 'Feriado — Paixão de Cristo', type: 'holiday' }],
    21: [{ title: 'Feriado — Tiradentes', type: 'holiday' }],
    25: [{ title: 'Entrega — Redação', type: 'assignment' }],
  },
}

const EVENT_COLORS = {
  holiday: { bg: '#FFF3E0', text: '#E65100', dot: '#FF7043' },
  exam: { bg: '#FFEBEE', text: '#C62828', dot: '#F44336' },
  assignment: { bg: '#E3F2FD', text: '#1565C0', dot: '#42A5F5' },
  info: { bg: '#E8F5E9', text: '#2E7D32', dot: '#66BB6A' },
  meeting: { bg: '#F3E5F5', text: '#6A1B9A', dot: '#AB47BC' },
}

const EVENT_LABELS = {
  holiday: 'Feriado',
  exam: 'Prova',
  assignment: 'Entrega',
  info: 'Informativo',
  meeting: 'Reunião',
}

const EVENT_ICONS = {
  holiday: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
      <line x1="9" y1="9" x2="9.01" y2="9"/>
      <line x1="15" y1="9" x2="15.01" y2="9"/>
    </svg>
  ),
  exam: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  ),
  assignment: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  info: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  ),
  meeting: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
}

const getFullMonthName = (shortMonthStr) => {
  const map = {
    'jan': 'janeiro', 'fev': 'fevereiro', 'mar': 'março', 'abr': 'abril',
    'mai': 'maio', 'jun': 'junho', 'jul': 'julho', 'ago': 'agosto',
    'set': 'setembro', 'out': 'outubro', 'nov': 'novembro', 'dez': 'dezembro'
  };
  return map[shortMonthStr] || shortMonthStr;
};

const getWeekLabelRange = (dates) => {
  const startSplit = dates[0].split(' ')
  const endSplit = dates[3].split(' ') // Thu
  return {
    label: `Semana de ${startSplit[0]} de ${getFullMonthName(startSplit[1])}`,
    range: `${startSplit[0]} de ${getFullMonthName(startSplit[1])} — ${endSplit[0]} de ${getFullMonthName(endSplit[1])}`
  }
}

function MinhaSemana() {
  const [activeTab, setActiveTab] = useState('horarios')
  const [expandedDays, setExpandedDays] = useState(() => {
    const todayIndex = new Date().getDay() - 1;
    return { [todayIndex >= 0 && todayIndex <= 3 ? todayIndex : 0]: true };
  })
  const [viewMode, setViewMode] = useState('list')
  const [weekModalOpen, setWeekModalOpen] = useState(false)
  const [weekOffset, setWeekOffset] = useState(0)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })

  // Rating state
  const [ratingLesson, setRatingLesson] = useState(null)
  const [tempRating, setTempRating] = useState(0)
  const [ratingText, setRatingText] = useState('')
  const [updateTrigger, setUpdateTrigger] = useState(0)
  const [showExplosion, setShowExplosion] = useState(false)

  const currentWeekDates = getCurrentWeekDates(weekOffset)
  const currentWeek = getWeekLabelRange(currentWeekDates)
  
  const prevWeekDates = getCurrentWeekDates(weekOffset - 1)
  const prevWeek = getWeekLabelRange(prevWeekDates)

  const nextWeekDates = getCurrentWeekDates(weekOffset + 1)
  const nextWeek = getWeekLabelRange(nextWeekDates)
  
  const todayDateObj = new Date()
  const ptMonths = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  const todayDateString = `${todayDateObj.getDate()} ${ptMonths[todayDateObj.getMonth()]}`

  const DAYS = [
    {
      day: 'Seg', date: currentWeekDates[0], expanded: true,
      lessons: [
        { id: '1', time: '18:00 às 18:50', subject: 'Matemática', title: '1.1 Coordenadas e distância entre pontos', teacher: 'Prof. Marcio Welker Corrêa', color: '#5c6bc0' },
        { id: '2', time: '18:50 às 19:40', subject: 'Matemática 4-Crédito', title: 'Conceitos básicos de crédito', teacher: 'Prof. Luís Carlos Meneses da Silva', color: '#5c6bc0' },
        { id: '3', time: '19:40 às 20:30', subject: 'Técnicas de Persuasão', title: 'O poder da retórica', teacher: 'Prof. Fernando Lippman Muralha', color: '#ffca28' },
      ]
    },
    {
      day: 'Ter', date: currentWeekDates[1], expanded: false,
      lessons: [
        { id: '201', time: '18:00 às 18:50', subject: 'Língua Portuguesa', title: 'Figuras de Linguagem', teacher: 'Profa. Paola Lins', color: '#ef5350' },
        { id: '101', time: '18:50 às 19:40', subject: 'Língua Inglesa', title: 'Verb To Be & Simple Present', teacher: 'Profa. Leda Vieira', color: '#ef5350' },
        { id: '301', time: '19:40 às 20:30', subject: 'Chefia e Liderança', title: '1. Preparação para a vida profissional', teacher: 'Profa. Viviane Assis', color: '#ffca28' },
      ]
    },
    {
      day: 'Qua', date: currentWeekDates[2], expanded: false,
      lessons: [
        { id: 'pd-1', time: '18:00 às 18:50', subject: 'Produtos Digitais', title: 'Introdução a UX Design', teacher: 'Prof. Bruno Baptista', color: '#2E7D32' },
        { id: '1', time: '18:50 às 19:40', subject: 'Matemática', title: '1.1 Coordenadas e distância entre pontos', teacher: 'Prof. Marcio Welker Corrêa', color: '#5c6bc0' },
        { id: '3', time: '19:40 às 20:30', subject: 'Técnicas de Persuasão', title: 'O poder da retórica', teacher: 'Prof. Fernando Lippman Muralha', color: '#ffca28' },
      ]
    },
    {
      day: 'Qui', date: currentWeekDates[3], expanded: false,
      lessons: [
        { id: '301', time: '18:00 às 18:50', subject: 'Chefia e Liderança', title: '1. Preparação para a vida profissional', teacher: 'Profa. Viviane Assis', color: '#ffca28' },
        { id: '201', time: '18:50 às 19:40', subject: 'Língua Portuguesa', title: 'Figuras de Linguagem', teacher: 'Profa. Paola Lins', color: '#ef5350' },
        { id: '2', time: '19:40 às 20:30', subject: 'Matemática 4-Crédito', title: 'Conceitos básicos de crédito', teacher: 'Prof. Luís Carlos Meneses da Silva', color: '#5c6bc0' },
      ]
    },
  ]

  const toggleDay = (idx) => {
    setExpandedDays(prev => ({ [idx]: !prev[idx] }))
  }

  // Month navigation
  const goToPrevMonth = () => {
    setCalendarMonth(prev => {
      const newMonth = prev.month - 1
      if (newMonth < 0) return { year: prev.year - 1, month: 11 }
      return { ...prev, month: newMonth }
    })
  }

  const goToNextMonth = () => {
    setCalendarMonth(prev => {
      const newMonth = prev.month + 1
      if (newMonth > 11) return { year: prev.year + 1, month: 0 }
      return { ...prev, month: newMonth }
    })
  }

  const goToToday = () => {
    const now = new Date()
    setCalendarMonth({ year: now.getFullYear(), month: now.getMonth() })
  }

  // Generate calendar days for a month
  const generateCalendar = (year, month) => {
    const firstDay = new Date(year, month, 1).getDay() // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const weeks = []
    let currentWeek = new Array(firstDay).fill(null)

    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek.push(day)
      if (currentWeek.length === 7) {
        weeks.push(currentWeek)
        currentWeek = []
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null)
      weeks.push(currentWeek)
    }
    return weeks
  }

  const weeks = generateCalendar(calendarMonth.year, calendarMonth.month)
  const monthKey = `${calendarMonth.year}-${String(calendarMonth.month + 1).padStart(2, '0')}`
  const currentMonthEvents = ALL_CALENDAR_EVENTS[monthKey] || {}
  const monthName = new Date(calendarMonth.year, calendarMonth.month).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  // Check if a day is today
  const today = new Date()
  const isToday = (day) =>
    day && calendarMonth.year === today.getFullYear() && calendarMonth.month === today.getMonth() && day === today.getDate()

  // Get upcoming events (sorted)
  const upcomingEvents = Object.entries(currentMonthEvents)
    .sort(([a], [b]) => Number(a) - Number(b))
    .flatMap(([day, events]) =>
      events.map(evt => ({ ...evt, day: Number(day) }))
    )

  const handleConfirmRating = () => {
    if (tempRating > 0 && ratingLesson) {
      localStorage.setItem(`odette_rating_${ratingLesson.id}`, tempRating)
      if (tempRating === 5) {
        setShowExplosion(true)
        setTimeout(() => setShowExplosion(false), 2000)
      }
    }
    setRatingLesson(null)
    setTempRating(0)
    setRatingText('')
    setUpdateTrigger(prev => prev + 1)
  }

  const handleRemoveRating = () => {
    if (ratingLesson) {
      localStorage.removeItem(`odette_rating_${ratingLesson.id}`)
    }
    setRatingLesson(null)
    setTempRating(0)
    setUpdateTrigger(prev => prev + 1)
  }

  return (
    <div className="page-content">
      <div className="container">
        {/* Tabs */}
        <div className="schedule-tabs">
          <button className={`schedule-tab ${activeTab === 'horarios' ? 'schedule-tab--active' : ''}`} onClick={() => setActiveTab('horarios')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            Cronograma
          </button>
          <button className={`schedule-tab ${activeTab === 'eventos' ? 'schedule-tab--active' : ''}`} onClick={() => setActiveTab('eventos')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            Calendário
          </button>
        </div>

        {activeTab === 'horarios' && (
          <>
            {/* Week selector */}
            <div className="schedule-controls">
              <div className="week-selector">
                <span className="week-selector__label">Seletor semanal</span>
                <button className="week-selector__btn" onClick={() => setWeekModalOpen(!weekModalOpen)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  {currentWeek.label}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ marginLeft: 'auto', transform: weekModalOpen ? 'rotate(180deg)' : 'none' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {weekModalOpen && (
                  <div className="week-selector__dropdown">
                    <button className="week-selector__item" onClick={() => { setWeekOffset(weekOffset - 1); setWeekModalOpen(false) }}>{prevWeek.range}</button>
                    <button className="week-selector__item active" onClick={() => setWeekModalOpen(false)}>{currentWeek.range}</button>
                    <button className="week-selector__item" onClick={() => { setWeekOffset(weekOffset + 1); setWeekModalOpen(false) }}>{nextWeek.range}</button>
                  </div>
                )}
              </div>
              <div className="view-toggle">
                <button 
                  className={`view-toggle__btn ${viewMode === 'list' ? 'view-toggle__btn--active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="Ver em lista"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="8" y1="6" x2="21" y2="6"/>
                    <line x1="8" y1="12" x2="21" y2="12"/>
                    <line x1="8" y1="18" x2="21" y2="18"/>
                    <line x1="3" y1="6" x2="3.01" y2="6"/>
                    <line x1="3" y1="12" x2="3.01" y2="12"/>
                    <line x1="3" y1="18" x2="3.01" y2="18"/>
                  </svg>
                </button>
                <button 
                  className={`view-toggle__btn ${viewMode === 'grid' ? 'view-toggle__btn--active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Ver em grade"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7"/>
                    <rect x="14" y="3" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/>
                    <rect x="14" y="14" width="7" height="7"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Days */}
            <div className="schedule-days">
              {DAYS.map((dayData, idx) => (
                <div key={idx} className="schedule-day">
                  <div className="schedule-day__sidebar">
                    <span className="schedule-day__name">{dayData.day}</span>
                    <span className="schedule-day__date">{dayData.date}</span>
                  </div>
                  <div className="schedule-day__content">
                    <button
                      className="schedule-day__toggle"
                      onClick={() => toggleDay(idx)}
                    >
                      {expandedDays[idx]
                        ? 'Clique aqui para fechar'
                        : `Clique para ver suas aulas programadas (${dayData.lessons.length})`
                      }
                    </button>

                    {expandedDays[idx] && dayData.lessons.length > 0 && (
                      <div className={`schedule-day__lessons schedule-day__lessons--${viewMode}`}>
                        {dayData.lessons.map(lesson => (
                          <div
                            key={lesson.id}
                            className={`lesson-card ${lesson.pending ? 'lesson-card--pending' : ''}`}
                            style={{ '--card-accent': lesson.color }}
                          >
                            <div className="lesson-card__header">
                              <span className="lesson-card__time">{lesson.time}</span>
                              <span className="lesson-card__subject">{lesson.subject}</span>
                            </div>
                            <h3 className="lesson-card__title">{lesson.title}</h3>
                            <p className="lesson-card__teacher">{lesson.teacher}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'var(--space-md)' }}>
                              <Link to={`/aula/${lesson.id}`} state={{ date: dayData.date }} className="lesson-card__btn" style={{ marginTop: 0 }}>
                                ACESSAR
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <line x1="5" y1="12" x2="19" y2="12"/>
                                  <polyline points="12 5 19 12 12 19"/>
                                </svg>
                              </Link>
                              
                              {(() => {
                                const savedRating = Number(localStorage.getItem(`odette_rating_${lesson.id}`)) || 0;
                                return (
                                  <button
                                    onClick={() => {
                                      setRatingLesson({...lesson, displayDate: dayData.date});
                                      setTempRating(savedRating);
                                    }}
                                    className={`lesson-card__rate-btn ${savedRating ? 'lesson-card__rate-btn--rated' : ''}`}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill={savedRating ? '#fbbf24' : 'none'} stroke="currentColor" strokeWidth="2">
                                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                                    </svg>
                                    {savedRating ? `Avaliado` : 'Avaliar'}
                                  </button>
                                );
                              })()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Rating Modal for Minha Semana */}
            {ratingLesson && createPortal(
              <div className="odette-rating-overlay">
                <div className="odette-rating-modal">
                  <div className="odette-rating-modal__header">
                    <div className="odette-rating-modal__meta">
                      <span className="odette-rating-modal__badge" style={{ background: ratingLesson.color || 'var(--primary)' }}>
                        {ratingLesson.subject}
                      </span>
                      <h4 className="odette-rating-modal__title">{ratingLesson.title}</h4>
                      <div className="odette-rating-modal__details">
                        <div className="odette-rating-modal__detail-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                          </svg>
                          <span>{ratingLesson.teacher}</span>
                        </div>
                        <div className="odette-rating-modal__detail-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                          </svg>
                          <span>{ratingLesson.time}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => setRatingLesson(null)} className="odette-rating-modal__close">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                  <div className="odette-rating-modal__body">
                    {ratingLesson.displayDate !== todayDateString ? (
                      <div className="odette-rating-blocked" style={{ textAlign: 'center', padding: '24px 0' }}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/>
                          <line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        <h4 style={{ margin: '16px 0 8px', fontSize: '18px', color: 'var(--text-primary)' }}>Avaliação Indisponível</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.5' }}>Você só pode classificar esta aula no dia atual de sua exibição ({ratingLesson.displayDate}).</p>
                      </div>
                    ) : (
                      <>

                        <div className="odette-rating-stars">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button 
                              key={star} 
                              onClick={() => setTempRating(star)} 
                              className={`odette-rating-star ${star <= tempRating ? 'active' : ''}`}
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
                            disabled={tempRating === 0}
                            onClick={handleConfirmRating}
                            className="odette-rating-modal__btn odette-rating-modal__btn--submit"
                          >
                            Confirmar Avaliação
                          </button>
                          {(Number(localStorage.getItem(`odette_rating_${ratingLesson.id}`)) > 0) && (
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
            {showExplosion && createPortal(
              <div className="odette-star-explosion">
                {[...Array(5)].map((_, i) => <div key={i} className="odette-star-explosion__particle">★</div>)}
              </div>,
              document.body
            )}
          </>
        )}

        {activeTab === 'eventos' && (
          <div className="calendar-section">
            {/* Month navigation */}
            <div className="calendar-header">
              <div className="calendar-header__nav">
                <button className="calendar-nav-btn" onClick={goToPrevMonth}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                </button>
                <h3 className="calendar-month-title">{monthName}</h3>
                <button className="calendar-nav-btn" onClick={goToNextMonth}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </button>
              </div>
              <button className="calendar-today-btn" onClick={goToToday}>
                Hoje
              </button>
            </div>

            <div className="calendar-grid">
              <div className="calendar-weekdays">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
                  <span key={d} className="calendar-weekday">{d}</span>
                ))}
              </div>
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="calendar-week">
                  {week.map((day, dIdx) => {
                    const events = day ? currentMonthEvents[day] || [] : []
                    const todayClass = isToday(day)
                    return (
                      <div
                        key={dIdx}
                        className={`calendar-day ${!day ? 'calendar-day--empty' : ''} ${todayClass ? 'calendar-day--today' : ''} ${events.length > 0 ? 'calendar-day--has-event' : ''}`}
                      >
                        {day && (
                          <>
                            <span className="calendar-day__number">{day}</span>
                            {events.map((evt, eIdx) => {
                              const colors = EVENT_COLORS[evt.type]
                              return (
                                <span
                                  key={eIdx}
                                  className="calendar-day__event"
                                  style={{
                                    background: colors.bg,
                                    color: colors.text,
                                    borderLeft: `3px solid ${colors.dot}`,
                                  }}
                                  title={evt.title}
                                >
                                  {evt.title}
                                </span>
                              )
                            })}
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>

            {/* Event legend */}
            <div className="calendar-legend">
              {Object.entries(EVENT_COLORS).map(([type, colors]) => (
                <span key={type} className="calendar-legend__item">
                  <span className="calendar-legend__dot" style={{ background: colors.dot }}></span>
                  {EVENT_LABELS[type]}
                </span>
              ))}
            </div>

            {/* Upcoming events list */}
            <div className="calendar-events-section">
              <h4 className="calendar-events-section__title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
                Próximos eventos
              </h4>
              {upcomingEvents.length > 0 ? (
                <div className="calendar-events-grid">
                  {upcomingEvents.map((evt, eIdx) => {
                    const colors = EVENT_COLORS[evt.type]
                    return (
                      <div key={eIdx} className="calendar-event-card" style={{ '--event-color': colors.dot, '--event-bg': colors.bg, '--event-text': colors.text }}>
                        <div className="calendar-event-card__date-row">
                          <span className="calendar-event-card__date">
                            {evt.day}
                          </span>
                          <span className="calendar-event-card__month">
                            {new Date(calendarMonth.year, calendarMonth.month).toLocaleDateString('pt-BR', { month: 'short' })}
                          </span>
                        </div>
                        <div className="calendar-event-card__info">
                          <span className="calendar-event-card__badge" style={{ background: colors.bg, color: colors.text }}>
                            {EVENT_ICONS[evt.type]}
                            {EVENT_LABELS[evt.type]}
                          </span>
                          <span className="calendar-event-card__title">{evt.title}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="calendar-events-empty">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  <p>Nenhum evento para este mês.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MinhaSemana
