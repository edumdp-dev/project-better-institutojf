import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header/Header'
import MinhaSemana from './pages/MinhaSemana/MinhaSemana'
import Aula from './pages/Aula/Aula'
import Disciplinas from './pages/Disciplinas/Disciplinas'
import Disciplina from './pages/Disciplina/Disciplina'
import Perfil from './pages/Perfil/Perfil'
import Chatbot from './components/Chatbot/Chatbot'
import { LESSONS_DATA, DISCIPLINES_DATA } from './data/mockData'
import './App.css'

function App() {
  const location = useLocation()
  let chatbotSubject = 'Geral'
  let chatbotContext = 'Perrone Assistente Educacional'

  if (location.pathname.startsWith('/aula/')) {
    const id = location.pathname.split('/')[2]
    const lesson = LESSONS_DATA[id]
    if (lesson) {
      chatbotSubject = lesson.subject
      chatbotContext = `${lesson.subject} - ${lesson.title}`
    }
  } else if (location.pathname.startsWith('/disciplina/')) {
    const id = location.pathname.split('/')[2]
    const discipline = DISCIPLINES_DATA[id]
    if (discipline) {
      chatbotSubject = discipline.name
      chatbotContext = `Tópico geral de ${discipline.name}`
    }
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<><Header activeTab="semana" /><MinhaSemana /></>} />
        <Route path="/aula/:id" element={<Aula />} />
        <Route path="/disciplinas" element={<><Header activeTab="disciplinas" /><Disciplinas /></>} />
        <Route path="/disciplina/:id" element={<Disciplina />} />
        <Route path="/perfil" element={<Perfil />} />
      </Routes>
      <Chatbot subjectName={chatbotSubject} context={chatbotContext} />
    </div>
  )
}

export default App
