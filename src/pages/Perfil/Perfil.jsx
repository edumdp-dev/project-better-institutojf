import Header from '../../components/Header/Header'
import './Perfil.css'

function Perfil() {
  return (
    <>
      <Header activeTab="" />
      <div className="page-content" style={{ background: 'var(--bg)' }}>
        <div className="profile-page">
          
          <div className="profile-header">
            <div className="profile-avatar">
              <svg viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="16" fill="var(--border-light)"/>
                <circle cx="16" cy="13" r="5" fill="var(--text-muted)"/>
                <path d="M6 28c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="var(--text-muted)"/>
              </svg>
              <div className="profile-avatar__edit" title="Alterar foto">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                </svg>
              </div>
            </div>
            <div className="profile-info">
              <h1>Eduardo de Paula</h1>
              <p>eduardo.paula@institutojf.org.br</p>
              <span className="profile-badge">Fintech</span>
            </div>
          </div>

          <div className="profile-section">
            <h2>Dados Acadêmicos</h2>
            <div className="profile-data-grid">
              <div className="profile-data-item">
                <span className="profile-data-label">Turma</span>
                <span className="profile-data-value">3ºB Fintech</span>
              </div>
              <div className="profile-data-item">
                <span className="profile-data-label">Matrícula</span>
                <span className="profile-data-value">2020.1.182</span>
              </div>
              <div className="profile-data-item">
                <span className="profile-data-label">Ingresso</span>
                <span className="profile-data-value">Fevereiro de 2020</span>
              </div>
              <div className="profile-data-item">
                <span className="profile-data-label">Situação</span>
                <span className="profile-data-value" style={{ color: 'var(--color-green)' }}>Matriculado</span>
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h2>Preferências do Sistema</h2>
            <div className="profile-data-grid">
              <div className="profile-data-item">
                <span className="profile-data-label">Idioma</span>
                <span className="profile-data-value">Português (BR)</span>
              </div>
              <div className="profile-data-item">
                <span className="profile-data-label">Fuso Horário</span>
                <span className="profile-data-value">Brasília (UTC-3)</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}

export default Perfil
