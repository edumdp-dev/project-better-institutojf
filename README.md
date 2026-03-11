# Projeto Odette (Instituto J&F)

O Projeto Odette é um portal educacional moderno construído para o Instituto J&F. Ele foi desenvolvido para auxiliar os alunos em seus estudos, oferecendo um ambiente centralizado, com cronograma, disciplinas, anotações de aula e um assistente inteligente integrado - o **Perrone AI**.

## 🚀 Funcionalidades Principais

- **Assistente Perrone AI Integrado**: Um tutor inteligente de estudos, ético e restrito, construído para facilitar o aprendizado (através da API OpenRouter), evitando entregar respostas diretas e estimulando a capacidade analítica.
- **Cronograma e Calendário Premium**: Visualização simples e intuitiva das aulas da semana e eventos mensais. Avaliação gamificada e animada do rendimento de cada aula com explosão de estrelas!
- **Caderno Virtual Inteligente**: Os alunos podem vincular notas com aulas específicas ou disciplinas na página do caderno. A IA pode ser usada para resumir notas, corrigir erros ortográficos e transformar os rascunhos em textos formais ou tópicos estruturados.
- **Modo Noturno & Design Responsivo**: Tematização automática via localStorage e layout super limpo otimizado tanto para desktops modernos quanto dispositivos móveis.
- **Integração com Material**: Os usuários tem acesso de PDF e slides atrelados às trilhas de estudo.

## 💻 Tech Stack

- **Framework**: React 19 + Vite
- **Roteamento**: React Router v7
- **Estilização**: Vanilla CSS com Design System Odette
- **Assistente AI**: OpenRouter API com formatação especializada de Markdown via Katex

## 📦 Como Executar Localmente

1. Clone o repositório:
```bash
git clone https://github.com/edumdp-dev/project-better-institutojf.git
```

2. Entre no diretório:
```bash
cd project-better-institutojf
```

3. Instale as dependências:
```bash
npm install
```

4. Crie um arquivo `.env` na raiz do projeto contendo as credenciais de inteligência artificial (nunca de commit nesse arquivo):
```env
VITE_OPENROUTER_KEY=sua_chave_aqui
```

5. Inicie o servidor localmente:
```bash
npm run dev
```

6. Abra [http://localhost:5173](http://localhost:5173) no seu navegador.

## 🚀 Como fazer o Deploy no Vercel

O projeto conta com o `vercel.json` na raiz garantindo o fallback de rotas. Ao dar Deploy via Vercel conectando direto pelo GitHub:
- Certifique-se que o Framework selecionado seja **Vite**.
- O Node version deve ser 18+.
- Não esqueça de inserir as chaves listadas em `.env` também na aba **Environment Variables** no painel da Vercel!
