import { useState, useRef, useEffect } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import Header from '../../components/Header/Header'
import { DISCIPLINES_DATA } from '../../data/mockData'
import './Disciplina.css'

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_KEY
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const OPENROUTER_MODEL = 'openrouter/free'

const DISCIPLINE_CONTENTS = {
  '1': [
    { id: 'lng-1', title: '1. Vocabulário — Greetings' },
    { id: 'lng-2', title: '2. Grammar — Present Tense' },
    { id: 'lng-3', title: '3. Reading Comprehension' },
  ],
  '2': [
    { id: 'lp-1', title: '1. Análise Sintática' },
    { id: 'lp-2', title: '2. Interpretação de Textos' },
    { id: 'lp-3', title: '3. Redação Dissertativa' },
  ],
  '3': [
    { id: 'lp2-1', title: '1. Literatura Brasileira' },
    { id: 'lp2-2', title: '2. Figuras de Linguagem' },
  ],
  '4': [
    { id: '4', title: '1. Polinômios' },
    { id: '5', title: '2. Equações algébricas' },
    { id: '6', title: '3. Funções multivariável' },
    { id: '1', title: '4. Geometria Analítica – Ponto' },
    { id: '2', title: '5. Geometria Analítica – Reta' },
    { id: '3', title: '6. Geometria Analítica – Circunferência' },
  ],
  '5': [
    { id: '2', title: '1. Conceitos básicos de crédito' },
    { id: 'mc-2', title: '2. Taxa de juros compostos' },
    { id: 'mc-3', title: '3. Amortização' },
  ],
  '6': [
    { id: 'pd-1', title: '1. Introdução a UX Design' },
    { id: 'pd-2', title: '2. Product Discovery' },
    { id: 'pd-3', title: '3. Desenvolvimento Ágil' },
  ],
  '7': [
    { id: 'tp-1', title: '1. Fundamentos da Persuasão' },
    { id: '3', title: '2. Técnicas de Influência' },
  ],
}

// Typewriter effect component for Notes
const TypewriterNote = ({ textTarget, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('')
  const isMounted = useRef(true)
  
  useEffect(() => {
    isMounted.current = true
    let i = 0
    const interval = setInterval(() => {
      if (!isMounted.current) {
        clearInterval(interval)
        return
      }
      i += 3
      setDisplayedText(textTarget.slice(0, i))
      if (i >= textTarget.length) {
        clearInterval(interval)
        if (onComplete && isMounted.current) {
          // Delay completion slightly so user sees the text finish
          setTimeout(() => {
            if (isMounted.current) onComplete(textTarget)
          }, 300)
        }
      }
    }, 10)
    
    return () => {
      isMounted.current = false
      clearInterval(interval)
    }
  }, [textTarget, onComplete])

  return <p style={{ whiteSpace: 'pre-line' }}>{displayedText}</p>
}

function Disciplina() {
  const { id } = useParams()
  const discipline = DISCIPLINES_DATA[id]
  const disciplineName = discipline ? discipline.name : 'Disciplina'
  const disciplineColor = discipline ? discipline.color : '#26C281'
  const contents = DISCIPLINE_CONTENTS[id] || DISCIPLINE_CONTENTS['4']
  const location = useLocation()
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'conteudos')

  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem(`odette_notes_${id}`)
    if (saved) return JSON.parse(saved)
    return [
      { id: 1, date: '23 fev', title: 'Anotações sobre o conteúdo', text: 'Pontos principais discutidos na aula passada. Lembrar de revisar os exercícios do material.', classId: '' },
      { id: 2, date: '20 fev', title: 'Revisão para prova', text: 'Fórmulas importantes e conceitos chave. Focar na segunda parte da matéria.', classId: '' }
    ]
  })

  // Tag filtering
  const [filterClassId, setFilterClassId] = useState('all')

  // AI loading per note
  const [aiLoadingNotes, setAiLoadingNotes] = useState({})
  const [aiErrorNotes, setAiErrorNotes] = useState({})
  const [aiTypingNotes, setAiTypingNotes] = useState({})
  // AI Prompt Popover
  const [aiPromptOpenFor, setAiPromptOpenFor] = useState(null)
  const [aiPromptInput, setAiPromptInput] = useState('')

  const [editingNoteId, setEditingNoteId] = useState(null)
  const [editForm, setEditForm] = useState({ title: '', text: '', classId: '' })

  const saveNotes = (updated) => {
    setNotes(updated)
    localStorage.setItem(`odette_notes_${id}`, JSON.stringify(updated))
  }

  const handleAddNote = () => {
    const newNote = {
      id: Date.now(),
      date: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }),
      title: 'Nova Anotação',
      text: '',
      classId: ''
    }
    const updated = [newNote, ...notes]
    saveNotes(updated)
    startEditing(newNote)
  }

  const startEditing = (note) => {
    setEditingNoteId(note.id)
    setEditForm({ title: note.title, text: note.text, classId: note.classId || '' })
  }

  const saveEdit = (id) => {
    const updated = notes.map(n => n.id === id ? { ...n, title: editForm.title || 'Sem título', text: editForm.text, classId: editForm.classId } : n)
    saveNotes(updated)
    setEditingNoteId(null)
  }

  const deleteNote = (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta anotação?')) {
      const updated = notes.filter(n => n.id !== id)
      saveNotes(updated)
    }
  }

  // ---- AI Functions ----
  const callAI = async (prompt, systemRole = 'Você é um assistente educacional que ajuda a melhorar anotações de estudantes.') => {
    const res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'O Perrone - Instituto J&F',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          { role: 'system', content: systemRole },
          { role: 'user', content: prompt }
        ]
      })
    })

    if (!res.ok) {
      throw new Error(`Status ${res.status}`)
    }

    const data = await res.json()
    return data.choices?.[0]?.message?.content || ''
  }

  const handleAiCorrection = async (note) => {
    setAiLoadingNotes(prev => ({ ...prev, [note.id]: true }))
    setAiErrorNotes(prev => ({ ...prev, [note.id]: null }))
    try {
      const classRef = note.classId ? contents.find(c => c.id === note.classId)?.title : disciplineName
      const context = `Contexto da disciplina: ${disciplineName}. Aula referenciada: ${classRef || 'Geral'}.`
      
      const prompt = `Por favor, corrija qualquer erro ortográfico, gramatical ou conceitual da seguinte anotação feita pelo aluno. NÃO crie novos conceitos, apenas corrija os termos (ex: 'gawthlo' escrito errado pode ser 'gatilho'). Mantenha o tom original. Retorne SOMENTE o texto final pronto. \n\n${context}\n\nAnotação: "${note.text}"`
      
      const correctedText = await callAI(prompt)
      if (correctedText) {
        setAiTypingNotes(prev => ({ ...prev, [note.id]: correctedText.trim() }))
        const updated = notes.map(n => n.id === note.id ? { ...n, text: '', previousText: n.text } : n)
        saveNotes(updated)
      }
    } catch (e) {
      setAiErrorNotes(prev => ({ ...prev, [note.id]: 'Erro ao corrigir com a IA. O serviço pode estar indisponível, tente novamente.' }))
    } finally {
      setAiLoadingNotes(prev => ({ ...prev, [note.id]: false }))
    }
  }

  const handleAiRewrite = async (note, requirement) => {
    setAiLoadingNotes(prev => ({ ...prev, [note.id]: true }))
    setAiErrorNotes(prev => ({ ...prev, [note.id]: null }))
    setAiPromptOpenFor(null)
    setAiPromptInput('')
    try {
      let instructions = requirement
      if (requirement === 'formal') instructions = 'Reescreva a anotação para torná-la formal, acadêmica e clara.'
      if (requirement === 'bullets') instructions = 'Transforme a anotação em uma lista de bullet points (tópicos curtos e diretos) para facilitar o estudo.'

      const prompt = `${instructions}\n\nAnotação original:\n"${note.text}"\n\nRetorne SOMENTE o resultado reescrito formatado.`
      
      const rewrittenText = await callAI(prompt)
      if (rewrittenText) {
        setAiTypingNotes(prev => ({ ...prev, [note.id]: rewrittenText.trim() }))
        const updated = notes.map(n => n.id === note.id ? { ...n, text: '', previousText: n.text } : n)
        saveNotes(updated)
      }
    } catch (e) {
      setAiErrorNotes(prev => ({ ...prev, [note.id]: 'Falha ao reescrever. O limite de requisições da IA pode ter sido atingido.' }))
    } finally {
      setAiLoadingNotes(prev => ({ ...prev, [note.id]: false }))
    }
  }

  const undoAiChange = (noteId) => {
    const updated = notes.map(n => n.id === noteId ? { ...n, text: n.previousText, previousText: undefined } : n)
    saveNotes(updated)
  }

  const filteredNotes = notes.filter(n => filterClassId === 'all' || n.classId === filterClassId)

  return (
    <>
      <Header activeTab="disciplinas" variant="discipline" disciplineName={disciplineName} disciplineColor={disciplineColor} />
      <div className="page-content" style={{ paddingTop: 0 }}>
        {/* Tabs */}
        <div className="disciplina-tabs">
          <button
            className={`disciplina-tab ${activeTab === 'conteudos' ? 'disciplina-tab--active' : ''}`}
            onClick={() => setActiveTab('conteudos')}
          >
            Conteúdos
          </button>
          <button
            className={`disciplina-tab ${activeTab === 'avaliacao' ? 'disciplina-tab--active' : ''}`}
            onClick={() => setActiveTab('avaliacao')}
          >
            Avaliação
          </button>
          <button
            className={`disciplina-tab ${activeTab === 'caderno' ? 'disciplina-tab--active' : ''}`}
            onClick={() => setActiveTab('caderno')}
          >
            Caderno
          </button>
        </div>

        <div className="container">
          {activeTab === 'conteudos' && (
            <div className="disciplina-content-list">
              {contents.map((item, idx) => (
                <Link 
                  key={idx} 
                  to={`/aula/${item.id}`} 
                  state={{ fromDiscipline: id }}
                  className="content-item"
                >
                  <span className="content-item__title">{item.title}</span>
                  <svg 
                    className="content-item__arrow"
                    width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  >
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </Link>
              ))}
            </div>
          )}

          {activeTab === 'avaliacao' && (
            <div className="disciplina-tab-content">
              <div className="disciplina-eval-card">
                <div className="disciplina-eval-card__header">
                  <h3>Avaliação Final — {disciplineName}</h3>
                  <span className="disciplina-eval-card__status disciplina-eval-card__status--pending">Pendente</span>
                </div>
                <p>Data: 15/03/2025 • Peso: 40%</p>
              </div>
              <div className="disciplina-eval-card">
                <div className="disciplina-eval-card__header">
                  <h3>Trabalho em Grupo</h3>
                  <span className="disciplina-eval-card__status disciplina-eval-card__status--done">Entregue</span>
                </div>
                <p>Data: 28/02/2025 • Peso: 30% • Nota: 8.5</p>
              </div>
              <div className="disciplina-eval-card">
                <div className="disciplina-eval-card__header">
                  <h3>Participação</h3>
                  <span className="disciplina-eval-card__status disciplina-eval-card__status--progress">Em andamento</span>
                </div>
                <p>Peso: 30% • Frequência: 92%</p>
              </div>
            </div>
          )}

          {activeTab === 'caderno' && (
            <div className="disciplina-tab-content">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                <button className="disciplina-add-note-btn" onClick={handleAddNote}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  Nova anotação
                </button>
                
                {notes.length > 0 && (
                  <select 
                    className="disciplina-filter-select"
                    value={filterClassId} 
                    onChange={(e) => setFilterClassId(e.target.value)}
                  >
                    <option value="all">Filtro: Todas as aulas</option>
                    {contents.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                )}
              </div>

              {filteredNotes.length === 0 && <p className="disciplina-empty">Nenhuma anotação encontrada.</p>}

              {filteredNotes.map(note => {
                const isAiBusy = aiLoadingNotes[note.id]
                const linkedClass = contents.find(c => c.id === note.classId)?.title
                
                return (
                  <div key={note.id} className="disciplina-note">
                    <div className="disciplina-note__header">
                      <div className="disciplina-note__date">
                        {note.date} • {linkedClass ? linkedClass : disciplineName}
                        {linkedClass && <span className="disciplina-note__tag" style={{ background: 'var(--primary)', color: 'white', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', marginLeft: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Vinculado à Aula</span>}
                      </div>
                      <div className="disciplina-note__actions" style={{ position: 'relative' }}>
                        {isAiBusy && <span style={{ fontSize: '12px', color: 'var(--primary)', alignSelf: 'center', marginRight: '8px' }}>IA Trabalhando...</span>}
                        {editingNoteId === note.id ? (
                          <button onClick={() => saveEdit(note.id)} className="note-action-btn note-action-btn--save" disabled={isAiBusy}>Salvar</button>
                        ) : (
                          <>
                            <button onClick={() => handleAiCorrection(note)} className="note-action-btn note-action-btn--ai" title="Corrigir anotação com IA" disabled={isAiBusy}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 3l2.5 5 5 2.5-5 2.5L12 18l-2.5-5-5-2.5 5-2.5L12 3z"/>
                              </svg>
                            </button>
                            <div style={{ position: 'relative' }}>
                              <button onClick={() => setAiPromptOpenFor(aiPromptOpenFor === note.id ? null : note.id)} className="note-action-btn note-action-btn--ai" title="Melhorar/Reescrever" disabled={isAiBusy}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.122 2.122m8.484 8.484l2.122 2.122M5.636 18.364l2.122-2.122m8.484-8.484l2.122-2.122"/></svg>
                              </button>
                              {aiPromptOpenFor === note.id && (
                                <div className="caderno-ai-popover">
                                  <h4>Ações Rápidas:</h4>
                                  <button className="caderno-ai-popover__btn" onClick={() => handleAiRewrite(note, 'formal')}>Mais formal/acadêmico</button>
                                  <button className="caderno-ai-popover__btn" onClick={() => handleAiRewrite(note, 'bullets')}>Transformar em tópicos</button>
                                  <h4>Customizado:</h4>
                                  <input className="caderno-ai-popover__input" type="text" value={aiPromptInput} onChange={e => setAiPromptInput(e.target.value)} placeholder="O que deseja alterar?" />
                                  <button className="caderno-ai-popover__apply" onClick={() => handleAiRewrite(note, aiPromptInput)} disabled={!aiPromptInput.trim()}>Aplicar</button>
                                </div>
                              )}
                            </div>
                            <button onClick={() => startEditing(note)} className="note-action-btn note-action-btn--edit" title="Editar anotação" disabled={isAiBusy}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button onClick={() => deleteNote(note.id)} className="note-action-btn note-action-btn--delete" title="Excluir anotação" disabled={isAiBusy}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    
                    {editingNoteId === note.id ? (
                      <div className="disciplina-note__edit-form">
                        <input 
                          type="text" 
                          value={editForm.title} 
                          onChange={e => setEditForm({...editForm, title: e.target.value})} 
                          className="disciplina-note__input"
                          placeholder="Título da anotação"
                        />
                        <div className="disciplina-note__tag-selector">
                          <button 
                            className={`disciplina-note__tag-btn ${editForm.classId === '' ? 'active' : ''}`}
                            onClick={() => setEditForm({...editForm, classId: ''})}
                          >
                            Tópico Geral
                          </button>
                          {contents.map(c => (
                            <button 
                              key={c.id}
                              className={`disciplina-note__tag-btn ${editForm.classId === c.id ? 'active' : ''}`}
                              onClick={() => setEditForm({...editForm, classId: c.id})}
                            >
                              {c.title}
                            </button>
                          ))}
                        </div>
                        <textarea 
                          value={editForm.text} 
                          onChange={e => setEditForm({...editForm, text: e.target.value})} 
                          className="disciplina-note__textarea"
                          placeholder="Escreva sua anotação aqui..."
                          rows={3}
                        />
                      </div>
                    ) : (
                      <>
                        <h4>{note.title}</h4>
                        {aiErrorNotes[note.id] && (
                          <div style={{ color: 'var(--color-red)', fontSize: '13px', marginTop: '8px', padding: '10px', background: 'rgba(235,87,87,0.1)', borderRadius: '8px', border: '1px solid rgba(235,87,87,0.2)' }}>
                            {aiErrorNotes[note.id]}
                          </div>
                        )}
                        {note.previousText && !aiTypingNotes[note.id] && (
                          <button onClick={() => undoAiChange(note.id)} className="disciplina-note__undo" title="Desfazer modificações da Inteligência Artificial">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 7v6h6" />
                              <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                            </svg>
                            Desfazer IA
                          </button>
                        )}
                        {aiTypingNotes[note.id] ? (
                          <TypewriterNote 
                            textTarget={aiTypingNotes[note.id]} 
                            onComplete={(final) => {
                              const updated = notes.map(n => n.id === note.id ? { ...n, text: final } : n)
                              saveNotes(updated)
                              setAiTypingNotes(prev => {
                                const next = {...prev}
                                delete next[note.id]
                                return next
                              })
                            }}
                          />
                        ) : (
                          <p style={{ whiteSpace: 'pre-line' }}>{note.text}</p>
                        )}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Disciplina
