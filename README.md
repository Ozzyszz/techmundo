# UniFECAF Sorriso/MT — página promocional

Página promocional estática do polo UniFECAF de Sorriso/MT, com foco em descoberta de cursos, conversão para o WhatsApp do polo e uma experiência digital com mentores virtuais.

Feita em **HTML, CSS e JavaScript puro**, sem build e sem dependências de projeto. O único recurso externo obrigatório é o Google Fonts (Sora + Inter); há fallback para fontes do sistema.

> **Aviso:** este é um site demonstrativo independente, inspirado nos canais oficiais da UniFECAF. Não substitui o site oficial, o atendimento do polo nem os canais da instituição. Cursos, modalidades, valores, campanhas e indicadores podem mudar — confirme sempre com o polo.

## Como abrir

Abra `index.html` diretamente no navegador ou rode um servidor local:

```bash
cd techmundo
python3 -m http.server 8000
```

Depois acesse <http://localhost:8000>.

## Estrutura

```text
techmundo/
├── index.html              # conteúdo, SEO e seções da página
├── css/
│   └── styles.css          # design system, temas e responsividade
├── js/
│   └── main.js             # interações, mentores, quiz e formulário
├── assets/
│   ├── unifecaf-logo-white.png  # logo para fundos escuros
│   ├── unifecaf-logo-color.png  # logo para fundos claros
│   ├── mentor-lyra.svg          # avatar da Lyra
│   ├── mentor-fernando.svg      # avatar do Prof. Fernando
│   ├── favicon.svg              # ícone da aba
│   ├── og-unifecaf.png          # imagem de compartilhamento (1200×630)
│   └── og-unifecaf.svg          # fonte editável da imagem OG
└── README.md
```

## O que funciona

- **Hero com Aurora WebGL** (componente ReactBits adaptado) e card de estudante 3D com inclinação suave.
- **Menu mobile acessível** (fecha com Esc, clique fora ou link) e navegação com seção ativa.
- **Tema claro, escuro ou automático** no topo ou nas configurações, salvo em `localStorage`, com opção de reduzir animações.
- **12 cursos** com filtro por área e busca instantânea, incluindo estado vazio.
- **Teste vocacional** de 3 perguntas, com resultado por área, cursos sugeridos e CTA para o WhatsApp.
- **Mentores digitais demonstrativos**: Lyra (cursos e matrícula) e Prof. Fernando (carreira e tecnologia), com sugestões, troca de persona e histórico local por mentor.
- **Terminal secreto**: digite `help` no chat para abrir o boot com chuva Matrix, laptop 3D e painel de terminal.
- **Formulário de interesse** com máscara de WhatsApp, validação acessível e handoff para o WhatsApp do polo via `wa.me`. Os dados não são armazenados no site.
- **FAQ em acordeão**, depoimentos em carrossel acessível, contadores animados, spotlight cards, magnetismo nos botões e revelação ao rolar.
- **Movimento reduzido** respeitado em animações CSS e WebGL.
- **Fallback** de popup bloqueado no formulário: a tela de sucesso oferece um link direto para o WhatsApp.

## Componentes do ReactBits adaptados

Os seguintes componentes de <https://reactbits.dev/> foram estudados e reimplementados em vanilla JS/CSS, sem React:

| Componente | Uso no site |
| --- | --- |
| [Aurora](https://reactbits.dev/backgrounds/aurora) | Fundo animado do hero em WebGL puro |
| [SpotlightCard](https://reactbits.dev/components/spotlight-card) | Brilho que segue o cursor nos cards de curso |
| [CountUp](https://reactbits.dev/text-animations/count-up) | Números da faixa de indicadores |
| [SplitText](https://reactbits.dev/text-animations/split-text) | Entrada do título do hero |
| [Magnet](https://reactbits.dev/animations/magnet) | Atração magnética dos CTAs no desktop |

Créditos ao projeto ReactBits e aos seus autores. Os componentes foram adaptados ao contexto visual e às necessidades de acessibilidade desta página.

## Identidade e conteúdo

- **Marca:** UniFECAF — azul-marinho, azul e verde; lema “Seu sonho, nossa meta!”.
- **Polo:** Rua Mato Grosso, 2253 — Centro, Sorriso/MT, CEP 78896-013.
- **WhatsApp:** [(66) 99660-0355](https://wa.me/5566996600355).
- **E-mail:** unifecaf.sorriso@msdeducacao.com.br.
- **Instagram:** [@unifecafsorriso](https://www.instagram.com/unifecafsorriso/).
- **Cursos exibidos:** ADS, Ciência de Dados, Engenharia da Computação, Biomedicina, Farmácia, Nutrição, Pedagogia, Educação Física, Ciências Contábeis, Marketing, Design Gráfico e Design de Interiores. A oferta pode variar.
- **Indicadores:** nota MEC 4, 60 opções de cursos e avaliação 4,5 são apresentados com ressalva e atribuição a fontes públicas (Quero Bolsa). Confirme os dados atualizados com o polo.

Depoimentos e mentores são **ilustrativos/demonstrativos** e estão sinalizados na interface.

## Como personalizar

| O que mudar | Onde |
| --- | --- |
| Textos, cursos e dados do polo | `index.html` |
| Cores, fontes, espaçamentos e temas | `css/styles.css` → blocos `:root` e `[data-theme="light"]` |
| Perguntas e resultados do quiz | `js/main.js` → `quizQuestions` e `quizAreas` |
| Respostas dos mentores | `js/main.js` → `buildLyraReply` e `buildFernandoReply` |
| Sequência do terminal secreto | `js/main.js` → `terminalLines` |
| WhatsApp do formulário e CTAs | busque por `5566996600355` em `index.html` e `js/main.js` |
| Imagem de compartilhamento | `assets/og-unifecaf.png` (1200×630) |
| Logo e favicon | `assets/` |

> O chat funciona **localmente por regras**, sem modelo de IA conectado à internet. As respostas são limitadas aos temas de cursos, modalidades, matrícula, carreira e contato.

## Acessibilidade e desempenho

- Estrutura semântica com skip link, landmarks, rótulos ARIA e foco visível.
- Diálogos nativos (`<dialog>`), FAQ com `aria-expanded` e chat com `aria-live`.
- Respeito a `prefers-reduced-motion` e opção manual de movimento reduzido.
- Imagens com dimensões declaradas e fallback de gradiente para o Aurora.
- Site 100% estático: sem backend, sem cookies e sem rastreamento.

## Publicar

O projeto está publicado no GitHub Pages a partir da branch `main` (raiz):

- Site: <https://ozzyszz.github.io/techmundo/>
- Repositório: <https://github.com/Ozzyszz/techmundo>

Para atualizar, faça commit e envie para `main`; o Pages publica automaticamente.
