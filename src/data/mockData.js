// Lesson and Discipline data shared across the app

export const SUBJECT_COLORS = {
  'Matemática': '#5c6bc0',
  'Matemática 4-Crédito': '#5c6bc0',
  'Língua Inglesa': '#ef5350',
  'Língua Portuguesa': '#ef5350',
  'Chefia e Liderança': '#ffca28',
  'Técnicas de Persuasão': '#ffca28',
  'Produtos Digitais': '#2E7D32',
}

export const LESSONS_DATA = {
  // Matemática (Azul - Exatas)
  '1': { id: '1', subject: 'Matemática', title: '1.1 Coordenadas e distância entre pontos', teacher: 'Prof. Marcio Welker Corrêa', time: '18:00 a 18:50', materials: [
    { name: 'Lista 2 — Geometria Analítica', type: 'pdf' },
    { name: 'Slides — Coordenadas no Plano', type: 'slides' },
    { name: 'Exercícios Resolvidos', type: 'doc' },
  ]},
  '4': { id: '4', subject: 'Matemática', title: '1. Polinômios', teacher: 'Prof. Marcio Welker Corrêa', time: '', materials: [
    { name: 'Teoria — Polinômios e Operações', type: 'pdf' },
    { name: 'Lista de Exercícios 1', type: 'doc' },
  ]},
  '5': { id: '5', subject: 'Matemática', title: '2. Equações algébricas', teacher: 'Prof. Marcio Welker Corrêa', time: '', materials: [
    { name: 'Resumo — Equações do 1° e 2° grau', type: 'pdf' },
  ]},
  '6': { id: '6', subject: 'Matemática', title: '3. Funções multivariável', teacher: 'Prof. Marcio Welker Corrêa', time: '', materials: []},

  // Matemática 4-Crédito
  '2': { id: '2', subject: 'Matemática 4-Crédito', title: 'Conceitos básicos de crédito', teacher: 'Prof. Luís Carlos Meneses da Silva', time: '18:50 a 19:40', materials: [
    { name: 'Apostila — Crédito e Juros', type: 'pdf' },
    { name: 'Planilha de Cálculos', type: 'spreadsheet' },
  ]},

  // Técnicas de Persuasão
  '3': { id: '3', subject: 'Técnicas de Persuasão', title: 'O poder da retórica', teacher: 'Prof. Fernando Lippman Muralha', time: '19:40 a 20:30', materials: [
    { name: 'Artigo: A Arte de Convencer', type: 'pdf' }
  ]},

  // Língua Inglesa (Vermelho - Linguagens)
  '101': { id: '101', subject: 'Língua Inglesa', title: 'Verb To Be & Simple Present', teacher: 'Profa. Leda Vieira', time: '18:00 a 18:50', materials: [
    { name: 'Grammar Guide: Present Tense', type: 'pdf' },
    { name: 'Vocabulary List 1', type: 'doc' }
  ]},
  '102': { id: '102', subject: 'Língua Inglesa', title: 'Reading Comprehension', teacher: 'Profa. Leda Vieira', time: '', materials: [
    { name: 'Short Story: The Gift of the Magi', type: 'pdf' }
  ]},

  // Língua Portuguesa (Vermelho - Linguagens)
  '201': { id: '201', subject: 'Língua Portuguesa', title: 'Figuras de Linguagem', teacher: 'Profa. Paola Lins', time: '18:50 a 19:40', materials: [
    { name: 'Resumo Flexível: Metáforas e Metonímias', type: 'slides' }
  ]},
  '202': { id: '202', subject: 'Língua Portuguesa', title: 'Interpretação de Texto', teacher: 'Profa. Paola Lins', time: '', materials: [
    { name: 'Lista de Exercícios (ENEM)', type: 'pdf' }
  ]},

  // Chefia e Liderança (Amarelo - Humanas)
  '301': { id: '301', subject: 'Chefia e Liderança', title: '1. Preparação para a vida profissional', teacher: 'Profa. Viviane Assis', time: '19:40 a 20:30', materials: [
    { name: 'Guia de Carreira', type: 'pdf' }
  ]},
  '302': { id: '302', subject: 'Chefia e Liderança', title: '2. Autoconhecimento, comunicação, relacionamento, liderança e feedback.', teacher: 'Profa. Viviane Assis', time: '', materials: []},
  '303': { id: '303', subject: 'Chefia e Liderança', title: '3. Liderança - A coragem para liderar.', teacher: 'Profa. Viviane Assis', time: '', materials: []},
  '304': { id: '304', subject: 'Chefia e Liderança', title: '4. Cultura e Valores J&F', teacher: 'Profa. Viviane Assis', time: '', materials: []},
  '305': { id: '305', subject: 'Chefia e Liderança', title: '5. Competências vocacionais', teacher: 'Profa. Viviane Assis', time: '', materials: []},
  // Produtos Digitais
  'pd-1': { id: 'pd-1', subject: 'Produtos Digitais', title: 'Introdução a UX Design', teacher: 'Prof. Bruno Baptista', time: '18:00 a 18:50', materials: [
    { name: 'Apostila — Fundamentos de UX', type: 'pdf' },
    { name: 'Slides da Aula 1', type: 'slides' },
  ]},
}

export const DISCIPLINES_DATA = {
  '1': { name: 'Língua Inglesa', color: '#ef5350' },
  '2': { name: 'Língua Portuguesa', color: '#ef5350' },
  '3': { name: 'Chefia e Liderança', color: '#ffca28' },
  '4': { name: 'Matemática', color: '#5c6bc0' },
  '5': { name: 'Matemática 4-Crédito', color: '#5c6bc0' },
  '6': { name: 'Produtos Digitais', color: '#2E7D32' },
  '7': { name: 'Técnicas de Persuasão', color: '#ffca28' },
}
