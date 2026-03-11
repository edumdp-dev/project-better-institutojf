import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import logoHeader from '../../assets/logo_header.png'
import './Header.css'

function Header({ activeTab = 'semana', variant = 'default', disciplineName = '', disciplineColor = '' }) {
  const isDiscipline = variant === 'discipline'
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  
  // Fake notifications state that resets on reload
  const [notifications, setNotifications] = useState([
    { id: 1, text: <><strong>Matemática:</strong> Nova prova agendada para 10/03: Prova de Matemática.</>, time: 'Há 2 horas', read: false },
    { id: 2, text: <>O material da disciplina <strong>Técnicas de Persuasão</strong> foi atualizado.</>, time: 'Ontem', read: false }
  ])

  const settingsRef = useRef(null)
  const notifRef = useRef(null)
  const infoRef = useRef(null)

  // Initialize Dark Mode from localStorage
  useEffect(() => {
    const savedMode = localStorage.getItem('odette_darkmode')
    if (savedMode === 'true') {
      setIsDarkMode(true)
      document.documentElement.classList.add('dark-theme')
    }
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setIsSettingsOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotificationsOpen(false)
      }
      if (infoRef.current && !infoRef.current.contains(event.target)) {
        setIsInfoOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleOdetteEvent = (text) => {
    window.dispatchEvent(new CustomEvent('odette_ask', { detail: text }))
    setIsInfoOpen(false)
  }

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newMode = !prev
      localStorage.setItem('odette_darkmode', newMode)
      if (newMode) {
        document.documentElement.classList.add('dark-theme')
      } else {
        document.documentElement.classList.remove('dark-theme')
      }
      return newMode
    })
  }

  return (
    <header className={`header ${isDiscipline ? 'header--discipline' : ''}`}>
      <div className="header__bar">
        <Link to="/" className="header__logo">
          <img src={logoHeader} alt="Instituto J&F" className="header__logo-img" />
        </Link>

        <nav className="header__nav">
          <Link 
            to="/" 
            className={`header__nav-item ${activeTab === 'semana' ? 'header__nav-item--active' : ''}`}
          >
            <svg className="header__nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            Minha Semana
          </Link>
          <Link 
            to="/disciplinas" 
            className={`header__nav-item ${activeTab === 'disciplinas' ? 'header__nav-item--active' : ''}`}
          >
            <svg className="header__nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
            </svg>
            Disciplinas
          </Link>

        </nav>

        <div className="header__actions">
          
          <div className="header__dropdown-container" ref={infoRef}>
            <button 
              className={`header__action-btn ${isInfoOpen ? 'active' : ''}`}
              title="Sobre o Perrone"
              onClick={() => {
                setIsInfoOpen(!isInfoOpen)
                setIsSettingsOpen(false)
                setIsNotificationsOpen(false)
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="6" width="16" height="12" rx="3" stroke="currentColor" strokeWidth="2"/>
                <circle cx="9.5" cy="12" r="1.5" fill="currentColor"/>
                <circle cx="14.5" cy="12" r="1.5" fill="currentColor"/>
                <line x1="12" y1="6" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="2.5" r="1" fill="currentColor"/>
                <path d="M9 15h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            {isInfoOpen && (
              <div className="header__dropdown header__dropdown--info">
                <h4>Seu Assistente de Estudos</h4>
                <div style={{ padding: 'var(--space-md)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                  <strong>O Perrone</strong> é seu tutor integrado baseado em IA. Você pode fazer perguntas contextualizadas sobre qualquer matéria para ajudar na fixação e revisão do conteúdo.
                </div>
                <div style={{ padding: '0 var(--space-md) var(--space-md)' }}>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: 'var(--space-xs)' }}>Perguntas de Exemplo:</p>
                  <button className="chatbot-suggestion-btn" style={{ width: '100%', marginBottom: 'var(--space-xs)' }} onClick={() => handleOdetteEvent('Qual seu código de ética?')}>
                    Qual seu código de ética?
                  </button>
                  <button className="chatbot-suggestion-btn" style={{ width: '100%' }} onClick={() => handleOdetteEvent('Qual seu propósito?')}>
                    Qual seu propósito?
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="header__dropdown-container" ref={settingsRef}>
            <button 
              className={`header__action-btn ${isSettingsOpen ? 'active' : ''}`}
              title="Configurações"
              onClick={() => {
                setIsSettingsOpen(!isSettingsOpen)
                setIsNotificationsOpen(false)
                setIsInfoOpen(false)
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
            </button>
            {isSettingsOpen && (
              <div className="header__dropdown header__dropdown--settings">
                <h4>Configurações</h4>
                <div className="header__dropdown-item header__dropdown-item--toggle">
                  <div className="toggle-label">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                    </svg>
                    Modo Noturno
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" checked={isDarkMode} onChange={toggleDarkMode} />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <Link to="/perfil" className="header__dropdown-item" onClick={() => setIsSettingsOpen(false)}>Perfil do Usuário</Link>
                <button className="header__dropdown-item text-red">Sair</button>
              </div>
            )}
          </div>

          <div className="header__dropdown-container" ref={notifRef}>
            <button 
              className={`header__action-btn ${isNotificationsOpen ? 'active' : ''}`}
              title="Notificações"
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen)
                setIsSettingsOpen(false)
                setIsInfoOpen(false)
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {notifications.some(n => !n.read) && (
                <span className="header__badge">{notifications.filter(n => !n.read).length}</span>
              )}
            </button>
            {isNotificationsOpen && (
              <div className="header__dropdown header__dropdown--notif">
                <h4>Notificações recentes</h4>
                {notifications.length > 0 ? (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`header__dropdown-item header__notif-item ${notif.read ? 'header__notif-item--read' : ''}`}
                      onClick={() => setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n))}
                    >
                      {!notif.read && <span className="notif-dot"></span>}
                      <div style={{ marginLeft: notif.read ? '16px' : '0' }}>
                        <p>{notif.text}</p>
                        <small>{notif.time}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="header__dropdown-item" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma notificação
                  </div>
                )}
                {notifications.some(n => !n.read) && (
                  <button 
                    className="header__dropdown-view-all" 
                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                  >
                    Marcar todas como lidas
                  </button>
                )}
              </div>
            )}
          </div>
          <Link to="/perfil" className="header__user">
            <div className="header__user-info">
              <span className="header__user-name">Eduardo</span>
              <span className="header__user-class">3˚Em B</span>
            </div>
            <div className="header__avatar">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="16" fill="#e0e0e0"/>
                <circle cx="16" cy="13" r="5" fill="#9e9e9e"/>
                <path d="M6 28c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="#9e9e9e"/>
              </svg>
            </div>
          </Link>
        </div>
      </div>

      {isDiscipline && (
        <div
          className="header__discipline-bar"
          style={disciplineColor ? { background: disciplineColor } : undefined}
        >
          <span className="header__discipline-name">
            <svg className="header__discipline-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
            </svg>
            {disciplineName}
          </span>
        </div>
      )}
    </header>
  )
}

export default Header
