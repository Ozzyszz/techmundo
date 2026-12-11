# TechMundo — site de exemplo

Site institucional fictício para uma escola de informática e tecnologia para kids, teens e adultos.
Feito em **HTML, CSS e JavaScript puro**, sem build e sem dependências de projeto — só uma fonte do Google Fonts (com fallback para fontes do sistema).

## Como abrir

Abra o arquivo `index.html` direto no navegador ou rode um servidor local:

```bash
cd techmundo
python3 -m http.server 8000
```

Depois acesse <http://localhost:8000>.

## Estrutura

```text
techmundo/
├── index.html          # todo o conteúdo da página
├── css/
│   └── styles.css      # identidade visual, temas claro/escuro e responsivo
├── js/
│   └── main.js         # menu, quiz, FAQ, formulário, temas, bots e animações
└── assets/
    ├── favicon.svg       # ícone da aba
    ├── lyra-pixel.svg    # mascote/avatar da Lyra (IA)
    └── fernando-pixel.svg # avatar do professor convidado
```

## O que já funciona

- Menu mobile acessível (fecha com Esc, clique fora ou no link).
- Link do menu destacado conforme a seção visível.
- Quiz "Qual é o seu superpoder tech?" com resultado e reinício.
- FAQ em acordeão (só um item aberto por vez).
- Formulário com validação, máscara de WhatsApp e tela de sucesso.
- Pré-seleção do curso ao clicar em "Quero essa trilha" ou no resultado do quiz.
- Animações de entrada ao rolar, respeitando `prefers-reduced-motion`.
- **Tema claro, escuro ou automático** nas configurações (⚙️ no topo), salvo em `localStorage`. Também há a opção "Reduzir animações".
- **Bots & avatares**: conversa simulada com a Lyra (IA fictícia) ou com o professor convidado Fernando Padova. Cada persona tem saudação, sugestões e respostas próprias.
- A IA responde **qualquer pergunta**: cursos, carreira, ciências, história, curiosidades, piadas, data/hora e contas de matemática. Quando o assunto está fora da mini-enciclopédia local, ela devolve uma resposta criativa e útil — sem deixar o aluno sem retorno.
- Galeria de avatares em pixel art com seleção de persona — o chat troca de nome, avatar e estilo de resposta. O professor Fernando usa óculos retangulares.
- **Palco do avatar**: o personagem completo (Lyra ou Fernando) fica na coluna esquerda, ao lado das conversas, com um laptop 3D que gira lentamente ao executar comandos.
- **Easter eggs de terminal**: são **73 comandos** Linux e Windows — `cmatrix`, `neofetch`, `htop`, `sl`, `cowsay`, `fortune`, `ipconfig`, `tasklist`, `notepad`, `calc`, `chkdsk`, `sfc`, `taskkill`, `rm -rf`, `format`, `winget` e vários outros. Eles abrem uma janela de terminal animada ao lado do avatar, com cores, saídas e animações próprias; o personagem reage e o laptop mostra o comando rodando. A chuva de letras do `cmatrix` aparece no terminal e na tela do laptop. Os comandos também são respondidos no chat.
- Aba "Avatares" preparada para receber novos personagens ("Seu avatar aqui").

## Como personalizar

| O que mudar | Onde |
| --- | --- |
| Nome da escola, textos, cursos e depoimentos | `index.html` |
| Cores, fontes, espaçamentos e cantos arredondados | `css/styles.css` → bloco `:root` |
| Logo da aba | `assets/favicon.svg` |
| WhatsApp, e-mail e endereço | busque por `99999-0000`, `5511999990000`, `oi@techmundo.com.br`, `Rua das Descobertas` |
| Textos do quiz e resultados | `js/main.js` → constantes `questions` e `results` |
| Personalidade e respostas da Lyra/Fernando | `js/main.js` → objetos `personas` e função `buildReply` |
| Curiosidades, ciência e história da IA | `js/main.js` → constante `knowledgeBase` |
| Cálculos, data e hora | `js/main.js` → funções `trySolveMath`, `buildReply` |
| Comandos e saídas dos terminais secretos | `js/main.js` → constante `terminalCommands` |
| Estilo do terminal e animação de abertura | `css/styles.css` → bloco `avatar-terminal` |
| Palco do avatar, laptop 3D e chuva do laptop | `css/styles.css` → bloco `Palco do avatar + laptop do terminal` |
| Chuva de letras do `cmatrix` | `js/main.js` → funções `startMatrixRain` e `fillLaptopRain` |
| Avatares em pixel art | `assets/lyra-pixel.svg`, `assets/fernando-pixel.svg` |
| Cores do tema escuro | `css/styles.css` → bloco `html[data-theme="dark"]` |
| Ano do rodapé | automático |
| Aviso de conteúdo fictício | `index.html` → classe `footer-disclaimer` |

> Os dados de contato, endereço, depoimentos, personalidades e respostas dos bots são fictícios, criados apenas como exemplo. O "chat" funciona localmente por regras, mini-enciclopédia e calculadora simples — não é um modelo de IA conectado à internet.

## Formulário

Hoje o envio é demonstrativo: valida os campos e mostra a tela de sucesso sem enviar nada.
Para receber de verdade, integre um serviço como [Formspree](https://formspree.io/), [Getform](https://getform.io/) ou sua própria API no trecho indicado em `js/main.js`:

```js
// Demonstração: aqui entraria a integração real
// (Formspree, Getform ou uma API própria).
```

## Publicar

Por ser um site estático, dá para publicar arrastando a pasta no [Netlify Drop](https://app.netlify.com/drop), no Vercel ou no GitHub Pages, sem configurar build.

Este projeto está publicado no GitHub Pages:

- Site: <https://ozzyszz.github.io/techmundo/>
- Repositório: <https://github.com/Ozzyszz/techmundo>

Para atualizar, faça commit e envie para a branch `main`; o GitHub Pages publica a raiz do repositório automaticamente.

## Ideias para a próxima versão

- Área do aluno/professor com login e mural de projetos.
- Agenda de turmas e calendário de aulas.
- Galeria real com fotos das aulas e da mostra de projetos.
- Integração do formulário com WhatsApp ou CRM.
- Blog com novidades e dicas para as famílias.
