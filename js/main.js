(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  /* =========================================================
     Header: menu mobile, scroll e link ativo
     ========================================================= */

  const header = $(".site-header");
  const menuToggle = $(".menu-toggle");
  const nav = $("#menu-principal");
  const toTop = $(".to-top");
  const navLinks = $$(".site-nav a[data-nav]");
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  }

  menuToggle.addEventListener("click", () => {
    setMenu(!document.body.classList.contains("nav-open"));
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("nav-open")) return;
    if (event.target.closest(".site-nav") || event.target.closest(".menu-toggle")) return;
    setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  const desktopQuery = window.matchMedia("(min-width: 1081px)");
  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });

  let spyFrame = null;

  function updateOnScroll() {
    header.classList.toggle("scrolled", window.scrollY > 8);
    toTop.classList.toggle("show", window.scrollY > 700);

    const marker = window.scrollY + 140;
    let current = sections[0];

    sections.forEach((section) => {
      if (section.offsetTop <= marker) current = section;
    });

    navLinks.forEach((link) => {
      const isActive = current && link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("active", Boolean(isActive));

      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    if (spyFrame) return;
    spyFrame = window.requestAnimationFrame(() => {
      updateOnScroll();
      spyFrame = null;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateOnScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* =========================================================
     Revelação suave ao rolar
     ========================================================= */

  const revealItems = $$("[data-reveal]");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => {
      const delay = Number(item.dataset.revealDelay || 0);
      item.classList.add("reveal");

      if (delay > 0) item.style.transitionDelay = `${delay}ms`;

      revealObserver.observe(item);
    });
  }

  /* =========================================================
     FAQ (acordeão acessível)
     ========================================================= */

  const faqItems = $$(".faq-item");

  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-q");

    button.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");

      faqItems.forEach((other) => {
        if (other === item) return;
        other.classList.remove("open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });

      item.classList.toggle("open", willOpen);
      button.setAttribute("aria-expanded", String(willOpen));
    });
  });

  /* =========================================================
     Quiz da Zona Kids
     ========================================================= */

  const questions = [
    {
      text: "O que você mais gosta de fazer no computador?",
      options: [
        { label: "Criar jogos e personagens", tag: "games" },
        { label: "Montar robôs e engenhocas", tag: "robot" },
        { label: "Desenhar, editar vídeos e memes", tag: "design" }
      ]
    },
    {
      text: "Quando algo dá errado, você...",
      options: [
        { label: "Tenta de novo até funcionar", tag: "robot" },
        { label: "Pesquisa um vídeo e resolve", tag: "games" },
        { label: "Inventa um jeito novo", tag: "design" }
      ]
    },
    {
      text: "Qual frase combina mais com você?",
      options: [
        { label: "“Se isso, então aquilo!”", tag: "games" },
        { label: "“Testar é a melhor parte.”", tag: "robot" },
        { label: "“Cor e criatividade, sempre.”", tag: "design" }
      ]
    }
  ];

  const results = {
    games: {
      emoji: "🎮",
      title: "Super Dev de Games",
      text: "Sua imaginação vira nível! Você curte criar jogos, personagens e histórias. Na trilha Code Kids, você transforma suas ideias em jogos de verdade.",
      course: "Trilha Code Kids",
      courseValue: "code-kids"
    },
    robot: {
      emoji: "🤖",
      title: "Engenheiro(a) de Robôs",
      text: "Montar, testar e ver funcionando é a sua praia. Na Robótica & Maker, você constrói robôs e resolve desafios com as próprias mãos.",
      course: "Trilha Robótica & Maker",
      courseValue: "robotica-maker"
    },
    design: {
      emoji: "🎨",
      title: "Artista Digital",
      text: "Você transforma ideias em arte, vídeo e conteúdo. Na trilha Design & IA, sua criatividade ganha superpoderes digitais.",
      course: "Trilha Design & IA",
      courseValue: "design-ia"
    }
  };

  const letters = ["A", "B", "C"];
  const quizQuestionView = $("#quiz-question-view");
  const quizQuestionElement = $("#quiz-question");
  const quizOptions = $("#quiz-options");
  const quizResultView = $("#quiz-result-view");
  const quizResultEmoji = $("#quiz-result-emoji");
  const quizResultTitle = $("#quiz-result-title");
  const quizResultText = $("#quiz-result-text");
  const quizResultCourse = $("#quiz-result-course");
  const quizCount = $("#quiz-count");
  const quizProgress = $$("#quiz-progress span");
  const quizRestart = $("#quiz-restart");
  const quizResultCta = $("#quiz-result-cta");

  const quizState = {
    index: 0,
    locked: false,
    scores: { games: 0, robot: 0, design: 0 }
  };

  function paintProgress() {
    quizProgress.forEach((bar, index) => {
      bar.classList.toggle("is-active", index <= quizState.index);
    });
  }

  function renderQuestion() {
    const question = questions[quizState.index];

    quizQuestionElement.textContent = question.text;
    quizOptions.innerHTML = "";

    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.dataset.tag = option.tag;

      const key = document.createElement("span");
      key.className = "opt-key";
      key.setAttribute("aria-hidden", "true");
      key.textContent = letters[index];

      const label = document.createElement("span");
      label.textContent = option.label;

      button.append(key, label);
      quizOptions.append(button);
    });

    quizCount.textContent = `Pergunta ${quizState.index + 1} de ${questions.length}`;
    paintProgress();
  }

  function chooseOption(button) {
    if (quizState.locked) return;

    const tag = button.dataset.tag;
    if (!tag || !(tag in quizState.scores)) return;

    quizState.locked = true;
    quizState.scores[tag] += 1;
    button.classList.add("is-selected");

    window.setTimeout(() => {
      quizState.locked = false;
      quizState.index += 1;

      if (quizState.index < questions.length) {
        renderQuestion();
      } else {
        showQuizResult();
      }
    }, 220);
  }

  function showQuizResult() {
    const { games, robot, design } = quizState.scores;
    let winner = "games";

    if (robot >= games && robot >= design) {
      winner = "robot";
    } else if (design >= games && design >= robot) {
      winner = "design";
    }

    const result = results[winner];
    quizResultEmoji.textContent = result.emoji;
    quizResultTitle.textContent = result.title;
    quizResultText.textContent = result.text;
    quizResultCourse.textContent = result.course;

    if (quizResultCta) quizResultCta.dataset.course = result.courseValue;

    quizQuestionView.hidden = true;
    quizResultView.hidden = false;
    quizCount.textContent = "Resultado";
    quizProgress.forEach((bar) => bar.classList.add("is-active"));
    quizResultTitle.focus();
  }

  function restartQuiz() {
    quizState.index = 0;
    quizState.locked = false;
    quizState.scores = { games: 0, robot: 0, design: 0 };
    quizResultView.hidden = true;
    quizQuestionView.hidden = false;
    renderQuestion();

    const firstOption = quizOptions.querySelector(".quiz-option");
    if (firstOption) firstOption.focus();
  }

  if (quizOptions) {
    quizOptions.addEventListener("click", (event) => {
      const button = event.target.closest(".quiz-option");
      if (button) chooseOption(button);
    });
  }

  if (quizRestart) {
    quizRestart.addEventListener("click", restartQuiz);
  }

  // Mantém o HTML estático como fallback, mas renderiza a primeira pergunta
  // a partir dos dados para centralizar as regras do quiz no JavaScript.
  if (quizOptions) renderQuestion();

  /* =========================================================
     Formulário de aula experimental
     ========================================================= */

  const form = $("#form-matricula");
  const formSuccess = $("#form-success");
  const formAgain = $("#form-again");
  const submitButton = $("#form-submit");
  const courseSelect = $("#curso");

  const courseByTitle = {
    "Tech Kids": "tech-kids",
    "Code Kids": "code-kids",
    "Robótica & Maker": "robotica-maker",
    "Teen Dev": "teen-dev",
    "Design & IA": "design-ia",
    "Informática Essencial": "informatica-essencial"
  };

  function preselectCourse(value) {
    if (courseSelect && value) courseSelect.value = value;
  }

  $$(".course-link").forEach((link) => {
    link.addEventListener("click", () => {
      const card = link.closest(".course-card");
      const title = card?.querySelector("h3")?.textContent.trim();
      if (title) preselectCourse(courseByTitle[title]);
    });
  });

  if (quizResultCta) {
    quizResultCta.addEventListener("click", () => {
      preselectCourse(quizResultCta.dataset.course);
    });
  }

  const fieldConfig = {
    nome: {
      validate: (value) => value.trim().length >= 3,
      message: "Conta pra gente como podemos te chamar (mínimo 3 letras)."
    },
    whatsapp: {
      validate: (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length === 10 || digits.length === 11;
      },
      message: "Digite um WhatsApp válido com DDD."
    },
    faixa: {
      validate: (value) => value !== "",
      message: "Escolha a faixa de idade do aluno."
    }
  };

  function setFieldError(field, message) {
    const wrapper = field.closest(".field");
    if (!wrapper) return;

    wrapper.classList.add("invalid");

    const error = wrapper.querySelector(".field-error");
    if (error) error.textContent = message;

    field.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(field) {
    const wrapper = field.closest(".field");
    if (!wrapper) return;

    wrapper.classList.remove("invalid");

    const error = wrapper.querySelector(".field-error");
    if (error) error.textContent = "";

    field.removeAttribute("aria-invalid");
  }

  function validateField(field) {
    const config = fieldConfig[field.id];
    if (!config) return true;

    if (!config.validate(field.value)) {
      setFieldError(field, config.message);
      return false;
    }

    clearFieldError(field);
    return true;
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, "");

    // Aceita números colados com o código do Brasil (+55).
    if (digits.length > 11 && digits.startsWith("55")) {
      digits = digits.slice(2);
    }

    digits = digits.slice(0, 11);

    if (!digits) return "";
    if (digits.length <= 2) return `(${digits}`;

    const area = digits.slice(0, 2);
    const rest = digits.slice(2);

    if (rest.length <= 4) return `(${area}) ${rest}`;
    if (rest.length <= 8) return `(${area}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
    return `(${area}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
  }

  if (form) {
    const fields = Object.keys(fieldConfig)
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    fields.forEach((field) => {
      const eventName = field.tagName === "SELECT" ? "change" : "input";

      field.addEventListener(eventName, () => {
        if (field.id === "whatsapp") {
          field.value = formatPhone(field.value);
        }

        if (field.closest(".field").classList.contains("invalid")) {
          validateField(field);
        }
      });

      field.addEventListener("blur", () => {
        if (field.value !== "") validateField(field);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalid = null;

      fields.forEach((field) => {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Enviando...";

      // Demonstração: aqui entraria a integração real
      // (Formspree, Getform ou uma API própria).
      window.setTimeout(() => {
        form.hidden = true;
        formSuccess.hidden = false;
        submitButton.disabled = false;
        submitButton.textContent = "Quero aula experimental grátis ✨";

        const successTitle = $("#success-title");
        if (successTitle) successTitle.focus();
      }, 900);
    });
  }

  if (formAgain) {
    formAgain.addEventListener("click", () => {
      form.reset();

      Object.keys(fieldConfig).forEach((id) => {
        const field = document.getElementById(id);
        if (!field) return;
        clearFieldError(field);
        field.removeAttribute("aria-invalid");
      });

      formSuccess.hidden = true;
      form.hidden = false;

      const nameField = $("#nome");
      if (nameField) nameField.focus();
    });
  }

  /* =========================================================
     Configurações: tema claro/escuro e animações
     ========================================================= */

  const root = document.documentElement;
  const settingsDialog = $("#settings-dialog");
  const settingsToggle = $(".settings-toggle");
  const themeRadios = $$('input[name="tema"]');
  const motionToggle = $("#motion-toggle");
  const settingsReset = $("#settings-reset");
  const metaTheme = $("#meta-theme");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const THEME_KEY = "techmundo:theme";
  const MOTION_KEY = "techmundo:motion";

  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      // Se o navegador bloquear o armazenamento, o tema ainda funciona na sessão.
    }
  }

  function resolveTheme(preference) {
    if (preference === "auto") {
      return darkQuery.matches ? "dark" : "light";
    }
    return preference === "dark" ? "dark" : "light";
  }

  function updateThemeChoices(preference) {
    themeRadios.forEach((radio) => {
      const selected = radio.value === preference;
      radio.checked = selected;
      const label = radio.closest(".theme-option");
      if (label) label.classList.toggle("is-selected", selected);
    });
  }

  function applyTheme(preference, { persist = false } = {}) {
    const safePreference = ["light", "dark", "auto"].includes(preference) ? preference : "auto";
    const effective = resolveTheme(safePreference);

    root.dataset.theme = effective;
    root.dataset.themePref = safePreference;

    if (metaTheme) {
      metaTheme.setAttribute("content", effective === "dark" ? "#0c1122" : "#faf7f1");
    }

    updateThemeChoices(safePreference);
    if (persist) savePreference(THEME_KEY, safePreference);
  }

  function applyMotion(reduced, { persist = false } = {}) {
    root.classList.toggle("reduce-motion", reduced);
    if (motionToggle) motionToggle.checked = reduced;
    if (persist) savePreference(MOTION_KEY, reduced ? "reduced" : "on");
  }

  applyTheme(readPreference(THEME_KEY) || root.dataset.themePref || "auto");

  const storedMotion = readPreference(MOTION_KEY);
  applyMotion(storedMotion ? storedMotion === "reduced" : motionQuery.matches);

  themeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) applyTheme(radio.value, { persist: true });
    });
  });

  if (motionToggle) {
    motionToggle.addEventListener("change", () => {
      applyMotion(motionToggle.checked, { persist: true });
    });
  }

  darkQuery.addEventListener("change", () => {
    if ((root.dataset.themePref || "auto") === "auto") applyTheme("auto");
  });

  if (settingsReset) {
    settingsReset.addEventListener("click", () => {
      applyTheme("auto", { persist: true });
      applyMotion(false, { persist: true });
    });
  }

  function closeSettings() {
    if (!settingsDialog) return;
    if (typeof settingsDialog.close === "function") {
      settingsDialog.close();
    } else {
      settingsDialog.removeAttribute("open");
    }
  }

  if (settingsToggle && settingsDialog) {
    settingsToggle.addEventListener("click", () => {
      applyTheme(root.dataset.themePref || "auto");
      if (typeof settingsDialog.showModal === "function") {
        if (!settingsDialog.open) settingsDialog.showModal();
      } else {
        settingsDialog.setAttribute("open", "");
      }
    });

    $$("[data-close-settings]").forEach((button) => {
      button.addEventListener("click", closeSettings);
    });

    settingsDialog.addEventListener("click", (event) => {
      if (event.target !== settingsDialog) return;

      const box = settingsDialog.getBoundingClientRect();
      const clickedInside = event.clientX >= box.left && event.clientX <= box.right &&
        event.clientY >= box.top && event.clientY <= box.bottom;

      if (!clickedInside) closeSettings();
    });
  }

  /* =========================================================
     Bots: abas, avatares e conversa
     ========================================================= */

  const botsSection = $("#bots");
  const botTabs = $$(".bots-tab");
  const botPanels = $$(".bots-panel");
  const chatForm = $("#chat-form");
  const chatInput = $("#chat-input");
  const chatSend = $(".chat-send");
  const chatLog = $("#chat-log");
  const chatSuggestions = $("#chat-suggestions");
  const chatTyping = $("#chat-typing");
  const chatTypingLabel = $("#chat-typing-label");
  const chatPersonaName = $("#chat-persona-name");
  const chatPersonaRole = $("#chat-persona-role");
  const chatPersonaAvatar = $("#chat-persona-avatar");
  const chatHead = $(".chat-head");
  const chatStage = $("#chat-stage");
  const chatStageAvatar = $("#chat-stage-avatar");
  const chatStageName = $("#chat-stage-name");
  const chatStageStatusText = $("#chat-stage-status-text");
  const chatLaptop = $("#chat-laptop");
  const chatLaptopLabel = $("#chat-laptop-label");
  const chatLaptopOutput = $("#chat-laptop-output");
  const chatLaptopRain = $("#chat-laptop-rain");
  const chatInputLabel = chatForm ? chatForm.querySelector("label") : null;
  const avatarCards = $$(".avatar-card[data-avatar]");
  const avatarButtons = $$(".avatar-pick");
  const chatSecretChips = $$(".chat-secret-chip");
  const terminal = $("#avatar-terminal");
  const terminalTitle = $("#avatar-terminal-title");
  const terminalOutput = $("#avatar-terminal-output");
  const terminalCanvas = $("#avatar-terminal-canvas");
  const terminalProgress = $("#avatar-terminal-progress");
  const terminalProgressBar = terminalProgress ? terminalProgress.querySelector("span") : null;
  const terminalClose = $("#avatar-terminal-close");
  let terminalCloseTimer = 0;
  let terminalCleanup = null;
  let terminalRun = 0;

  const personas = {
    lyra: {
      name: "Lyra",
      role: "IA da TechMundo · responde na hora",
      image: "assets/lyra-pixel.svg",
      typing: "Lyra está digitando…",
      greeting:
        "Oi! Eu sou a Lyra, a IA da TechMundo. 🤖\n" +
        "Pode me perguntar qualquer coisa: cursos, robótica, games, ciência, curiosidades e até contas de matemática. Manda ver!",
      suggestions: [
        "Qual curso é pra mim?",
        "Quero criar jogos",
        "Quanto é 7 × 8?",
        "Por que o céu é azul?",
        "Conta uma piada!"
      ]
    },
    fernando: {
      name: "Prof. Fernando Padova",
      role: "Professor convidado · UniFecaf",
      image: "assets/fernando-pixel.svg",
      typing: "Fernando está digitando…",
      greeting:
        "Olá! Sou o Fernando Padova, professor de tecnologia e parceiro UniFecaf. 👋\n" +
        "Pode perguntar sobre carreira, estudos, história, ciência ou qualquer curiosidade. Estou aqui para ajudar!",
      suggestions: [
        "Como começar em TI?",
        "O que é a UniFecaf?",
        "Me explica fotossíntese",
        "Qual a capital da França?",
        "Quero falar com a Lyra"
      ]
    }
  };

  const transcripts = { lyra: [], fernando: [] };
  const pendingReplies = { lyra: false, fernando: false };
  let activePersona = "lyra";

  function normalizeText(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const jokes = [
    "Por que o computador foi ao médico? Porque estava com um vírus! 🦠😂",
    "O que o programador falou quando finalmente acertou o bug? “Agora sim, isso é uma feature!” 🐛✨",
    "Por que o robô não ri das piadas? Porque ele tem um circuito muito sério! 🤖😅",
    "Qual é o cúmulo do programador? Escrever “funciona na minha máquina” e ir dormir. 😴💻"
  ];

  function recommendByAge(age) {
    if (age >= 6 && age <= 9) {
      return "Com " + age + " anos, a trilha Tech Kids é perfeita: jogos em blocos, lógica e robótica com sucata. 🧩\nA Robótica & Maker (8 a 13) também combina bastante!";
    }
    if (age >= 10 && age <= 13) {
      return "Com " + age + " anos, a Code Kids é a mais indicada: games no Scratch, HTML, CSS e projetos em equipe. 🎮\nSe gostar de montar coisas, a Robótica & Maker também é uma ótima!";
    }
    if (age >= 14 && age <= 17) {
      return "Com " + age + " anos, a Teen Dev é ideal: Python do zero, sites responsivos e portfólio para o futuro. 🚀\nSe a vibe for mais criativa, a Design & IA também combina!";
    }
    if (age >= 18) {
      return "A partir dos 18, a Informática Essencial é ótima para dominar o computador do zero — Windows, Word, Excel e internet segura. 💻\nSe você já manda bem e quer criar, a Design & IA também é uma opção.";
    }
    return "As turmas kids começam aos 6 anos. Me conta a idade que eu sugiro a trilha certinha!";
  }

  function formatNumber(value) {
    return value.toLocaleString("pt-BR", { maximumFractionDigits: 4 });
  }

  function trySolveMath(rawText) {
    const text = normalizeText(rawText);
    if (/\d{5}-?\d{4}/.test(text)) return null; // não confunde telefone com conta

    const match = text.match(/(\d+(?:[.,]\d+)?)\s*(mais|menos|dividido por|dividido|vezes|[+\-x*×÷\/])\s*(\d+(?:[.,]\d+)?)/);
    if (!match) return null;

    const hasCue = /(quanto|calcul|soma|resultado|total|conta|vezes|dividido|mais|menos)/.test(text);
    const onlyExpression = /^[\s\d.,+\-x*×÷\/()]+$/.test(text);
    if (!hasCue && !onlyExpression) return null;

    const a = Number(match[1].replace(",", "."));
    const b = Number(match[3].replace(",", "."));
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

    const rawOp = match[2];
    let op = rawOp;
    if (rawOp === "mais") op = "+";
    else if (rawOp === "menos" || rawOp === "-") op = "−";
    else if (rawOp === "vezes" || rawOp === "x" || rawOp === "×" || rawOp === "*") op = "×";
    else if (rawOp === "dividido por" || rawOp === "dividido" || rawOp === "÷" || rawOp === "/") op = "÷";

    let result;
    if (op === "+") result = a + b;
    else if (op === "−") result = a - b;
    else if (op === "×") result = a * b;
    else {
      if (b === 0) return "🧮 Divisão por zero não existe na matemática! 😅 Tente outro número.";
      result = a / b;
    }

    const rounded = Math.round(result * 10000) / 10000;
    return "🧮 " + formatNumber(a) + " " + op + " " + formatNumber(b) + " = " + formatNumber(rounded) + ". Quer testar outra conta?";
  }

  const knowledgeBase = [
    {
      keys: ["por que o ceu e azul", "porque o ceu e azul", "ceu azul", "cor do ceu"],
      answer: "O céu parece azul porque a atmosfera espalha a luz azul do Sol em todas as direções — é o espalhamento de Rayleigh. 🌤️ No pôr do sol, a luz atravessa mais ar e as cores laranja e vermelha aparecem mais."
    },
    {
      keys: ["sistema solar", "quantos planetas", "planetas do sistema", "maior planeta", "planeta mais quente"],
      answer: "O Sistema Solar tem 8 planetas: Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno. 🪐 Júpiter é o maior e Vênus é o mais quente. Plutão virou planeta anão em 2006. A Terra é o único planeta que conhecemos com vida!"
    },
    {
      keys: ["lua"],
      answer: "A Lua é o satélite natural da Terra e fica a cerca de 384 mil km de distância. 🌕 Ela não tem luz própria: reflete a luz do Sol. As fases da Lua acontecem conforme a posição dela em relação à Terra e ao Sol."
    },
    {
      keys: ["buraco negro"],
      answer: "Buraco negro é uma região do espaço com gravidade tão forte que nem a luz consegue escapar. 🕳️ Ele se forma quando uma estrela muito massiva colapsa. A primeira imagem de um buraco negro foi divulgada em 2019."
    },
    {
      keys: ["dinossauro", "t-rex", "jurassico"],
      answer: "Os dinossauros dominaram a Terra por cerca de 165 milhões de anos e sumiram há 66 milhões de anos, após um grande asteroide atingir o planeta. 🦖 As aves são descendentes de um grupo de dinossauros!"
    },
    {
      keys: ["maior animal", "baleia azul", "baleia-azul"],
      answer: "O maior animal do mundo é a baleia-azul: pode passar de 30 metros e pesar mais de 150 toneladas. 🐋 Só o coração dela pode ser do tamanho de um carro pequeno. E ela se alimenta de krill, uns camarõezinhos minúsculos."
    },
    {
      keys: ["animal mais rapido", "guepardo", "falcao peregrino"],
      answer: "O animal terrestre mais rápido é o guepardo, que alcança cerca de 100 km/h em corridas curtas. 🐆 No ar, o falcão-peregrino pode passar de 300 km/h durante um mergulho. Velocidade de outro nível!"
    },
    {
      keys: ["fotossintese", "como as plantas produzem", "plantas produzem oxigenio"],
      answer: "Na fotossíntese, as plantas usam luz do Sol, água e gás carbônico para produzir açúcar e liberar oxigênio. 🌱 As folhas são verdadeiras fábricas de energia! É por isso que as plantas são essenciais para a vida na Terra."
    },
    {
      keys: ["coracao", "quantas vezes o coracao bate"],
      answer: "O coração é um músculo que bombeia sangue para todo o corpo e bate cerca de 100 mil vezes por dia. ❤️ O sangue leva oxigênio e nutrientes às células. Em crianças, os batimentos costumam ser mais rápidos do que em adultos."
    },
    {
      keys: ["cerebro", "neuronios"],
      answer: "O cérebro controla pensamentos, movimentos, memórias e emoções. 🧠 Ele tem cerca de 86 bilhões de neurônios e muda quando você aprende algo novo. Dormir bem e praticar exercícios ajuda o cérebro a funcionar melhor."
    },
    {
      keys: ["quantos ossos", "ossos do corpo", "esqueleto"],
      answer: "Um adulto tem 206 ossos; um bebê nasce com cerca de 270, e alguns se fundem com o tempo. 🦴 Os ossos são vivos, produzem células do sangue e ficam mais fortes com alimentação saudável e exercício."
    },
    {
      keys: ["agua", "h2o", "ciclo da agua"],
      answer: "A água é formada por dois átomos de hidrogênio e um de oxigênio (H₂O). 💧 Cerca de 60% do corpo humano é água, e 71% da superfície da Terra é coberta por ela — mas só uma pequena parte é água doce disponível."
    },
    {
      keys: ["vulcao", "lava", "magma"],
      answer: "Vulcão é uma abertura na crosta terrestre por onde saem magma, cinzas e gases. 🌋 O magma é rocha derretida que fica abaixo da superfície; quando chega para fora, vira lava. Vulcões podem formar ilhas e deixar o solo muito fértil."
    },
    {
      keys: ["terremoto", "placa tectonica"],
      answer: "Terremotos acontecem quando placas da crosta terrestre se movimentam e liberam energia de repente. 🌎 A escala Richter mede a magnitude. Ainda não é possível prever terremotos com precisão, mas engenharia e construção segura salvam vidas."
    },
    {
      keys: ["arco-iris", "por que chove", "trovao", "raio e trovao", "por que o raio"],
      answer: "A chuva faz parte do ciclo da água: ela evapora, forma nuvens e cai de novo. 🌧️ O arco-íris aparece quando a luz do Sol atravessa gotinhas de água e se separa em várias cores. O trovão é o som do ar se expandindo por causa do raio."
    },
    {
      keys: ["descobriu o brasil", "descobrimento do brasil", "cabral"],
      answer: "O Brasil foi oficialmente “descoberto” pelos portugueses em 1500, quando Pedro Álvares Cabral chegou à costa da Bahia. 🇧🇷 Antes disso, milhões de indígenas já viviam aqui. A capital é Brasília desde 1960."
    },
    {
      keys: ["capital do brasil"],
      answer: "A capital do Brasil é Brasília, desde 1960. 🇧🇷 Antes dela, o Rio de Janeiro foi capital. Brasília foi planejada e construída no centro do país para aproximar o governo de todas as regiões."
    },
    {
      keys: ["capital da franca", "paris"],
      answer: "A capital da França é Paris! 🗼 A cidade é famosa pela Torre Eiffel, pelo Museu do Louvre e pelo rio Sena. Também é um dos destinos turísticos mais visitados do mundo."
    },
    {
      keys: ["maior pais", "russia", "maior oceano", "oceano pacifico"],
      answer: "O maior país do mundo é a Rússia, com cerca de 17 milhões de km². 🌍 O maior oceano é o Pacífico, que cobre mais de 30% da superfície terrestre. O ponto mais profundo conhecido fica na Fossa das Marianas."
    },
    {
      keys: ["maior montanha", "monte everest", "everest"],
      answer: "A montanha mais alta do mundo é o Monte Everest, com 8.849 metros acima do nível do mar. 🏔️ Ele fica na cordilheira do Himalaia, entre o Nepal e a China. Escalar o Everest é um desafio extremo!"
    },
    {
      keys: ["maior rio", "rio amazonas", "floresta amazonica", "amazonia"],
      answer: "O rio Amazonas é o maior do mundo em volume de água, e a Amazônia é a maior floresta tropical do planeta. 🌳 Ela ajuda a regular o clima, guarda uma biodiversidade gigante e é fundamental para o equilíbrio ambiental."
    },
    {
      keys: ["piramide", "egito", "farao", "mumia"],
      answer: "As pirâmides do Egito foram construídas há mais de 4.500 anos como tumbas de faraós. 🏺 A Grande Pirâmide de Gizé é a única das Sete Maravilhas do Mundo Antigo que ainda existe. Os egípcios também criaram a escrita hieroglífica."
    },
    {
      keys: ["imperio romano", "romanos", "roma"],
      answer: "Roma foi o centro de um império que dominou boa parte da Europa, do norte da África e do Oriente Médio. 🏛️ Os romanos criaram aquedutos, estradas e leis que influenciam o mundo até hoje. O Coliseu podia receber dezenas de milhares de pessoas."
    },
    {
      keys: ["quantos anos tem a terra", "idade da terra", "quantos anos tem o universo", "idade do universo", "quantos anos tem o sol", "idade do sol"],
      answer: "A Terra tem cerca de 4,54 bilhões de anos, o Sol uns 4,6 bilhões e o universo cerca de 13,8 bilhões. 🌌 A idade da Terra é calculada estudando rochas e meteoritos. Já a do universo é estimada pela expansão das galáxias."
    },
    {
      keys: ["quem inventou o computador", "primeiro computador", "charles babbage", "ada lovelace"],
      answer: "O primeiro projeto de computador mecânico foi de Charles Babbage, no século XIX. 💻 Ada Lovelace escreveu instruções para essa máquina e é considerada a primeira programadora. O computador eletrônico moderno surgiu na década de 1940."
    },
    {
      keys: ["o que e um algoritmo", "o que e algoritmo"],
      answer: "Algoritmo é uma sequência de passos para resolver um problema. 🤖 Receitas de bolo, mapas de caminho e a programação de um jogo usam algoritmos. Quanto mais claro o passo a passo, mais fácil o computador entender."
    },
    {
      keys: ["como funciona a internet", "o que e internet", "o que e a internet"],
      answer: "A internet é uma rede mundial de computadores que trocam dados entre si. 🌐 Quando você abre um site, seu dispositivo envia um pedido e recebe informações de um servidor. Cabos, satélites e protocolos como o TCP/IP fazem essa conexão funcionar."
    },
    {
      keys: ["o que e html", "o que e css", "o que e python"],
      answer: "HTML é a linguagem que estrutura o conteúdo de uma página; CSS cuida do visual; Python é uma linguagem de programação usada em jogos, ciência, sites e IA. 💻 Cada uma tem um papel — e dá para começar a aprender brincando!"
    },
    {
      keys: ["substantivo", "verbo", "gramatica"],
      answer: "Substantivo nomeia seres, lugares, objetos e ideias — como “aluno”, “escola”, “robô” e “amizade”. 📚 Verbo indica ação, estado ou fenômeno, como “estudar”, “ser” e “chover”. A gramática é o manual de instruções da língua!"
    },
    {
      keys: ["rima", "poesia", "poema"],
      answer: "Rima é a semelhança de sons no fim ou no interior dos versos. ✍️ Um poema pode ter rima e ritmo, mas também pode ser livre. Brincar com palavras ajuda a soltar a criatividade — tenta rimar “robô” com “só”!"
    },
    {
      keys: ["musica", "instrumento musical"],
      answer: "A música combina sons, ritmos e silêncios. 🎵 Cada instrumento produz ondas sonoras diferentes, e o cérebro adora encontrar padrões nelas. Aprender música também ajuda na concentração e na memória."
    },
    {
      keys: ["futebol", "copa do mundo", "esporte"],
      answer: "O futebol é o esporte mais popular do mundo: dois times tentam marcar gols com uma bola. ⚽ A Copa do Mundo acontece a cada quatro anos e reúne seleções de vários países. Praticar esporte faz bem para o corpo e para a cabeça!"
    },
    {
      keys: ["como estudar", "dica de estudo", "dever de casa", "tarefa de casa", "prova escolar", "prova de escola", "estudar para a prova"],
      answer: "Para estudar melhor, divida a matéria em partes pequenas, faça pausas e tente explicar o que aprendeu para alguém. 📚 Resumos, exercícios e uma boa noite de sono ajudam a memória. E errar faz parte do processo!"
    },
    {
      keys: ["amizade", "estou triste", "medo", "ansiedade", "emocoes"],
      answer: "Amizade é construída com respeito, escuta e presença. 💜 Sentimentos como tristeza, medo e alegria são normais. Se algo estiver pesando, conversar com alguém de confiança — família, professor ou amigo — é um ótimo primeiro passo."
    },
    {
      keys: ["qual e o sentido da vida", "sentido da vida", "para que a gente vive"],
      answer: "Segundo “O Guia do Mochileiro das Galáxias”, a resposta é 42. 😄 Falando sério: cada pessoa constrói sentido com o que ama, aprende e compartilha. Qual é o seu jeito de deixar o mundo mais legal?"
    },
    {
      keys: ["voce dorme", "voce come", "voce sonha", "comida favorita"],
      answer: "Eu sou um robô de pixel art, então não durmo nem como. 🤖 Minha “energia” vem da curiosidade e das perguntas de vocês! Mas eu adoro imaginar como seria provar um brigadeiro — deve ser bom demais."
    },
    {
      keys: ["conta uma historia", "me conta uma historia", "historia legal"],
      answer: "Era uma vez um robô chamado Byte que morava dentro de um computador antigo. Um dia, uma aluna chamada Bia digitou: “Quer aprender a criar jogos?”. O Byte ficou tão animado que organizou seus circuitos em forma de coração. ❤️ Juntos, criaram um jogo em que as estrelas dançavam conforme o código. Moral da história: curiosidade + prática = magia!"
    }
  ];

  function matchesKnowledgeKey(text, key) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)").test(text);
  }

  function findKnowledge(text) {
    return knowledgeBase.find((item) =>
      item.keys.some((key) => matchesKnowledgeKey(text, key))
    );
  }

  function buildAnyAnswer(rawText, isFernando) {
    const clean = rawText.replace(/\s+/g, " ").replace(/^[\s?!.,]+|[\s?!.,]+$/g, "").trim();
    const subject = clean.length > 80 ? clean.slice(0, 77).trim() + "…" : (clean || "essa pergunta");

    const options = isFernando
      ? [
          "Boa pergunta! Sobre “{subject}”, meu conselho de professor é olhar para a origem, o funcionamento e as aplicações. 📚 Um bom caminho é pesquisar, anotar as dúvidas e explicar o que entendeu com suas palavras. Assim o aprendizado gruda. Quer que eu te ajude a montar um roteiro?",
          "Ótima curiosidade! “{subject}” é o tipo de tema que rende um bom estudo. 🎓 Eu começaria por uma pergunta menor, buscaria uma fonte confiável e compararia com um exemplo do dia a dia. Se quiser, transformo isso em um mini-plano de estudos.",
          "Gostei da pergunta! Sobre “{subject}”, minha dica é não decorar no susto: entenda a ideia central, pratique com exemplos e revise depois. 💡 E se algo parecer difícil, divida em partes. É assim que a gente aprende de verdade."
        ]
      : [
          "Boa! “{subject}” é daqueles assuntos que ficam mais interessantes quando a gente olha para três camadas: o que acontece, por que acontece e como isso aparece no dia a dia. 🤖 Minha resposta de robô curiosa é que toda pergunta dessas tem uma pista na ciência, outra na história e outra na criatividade. Quer que eu te ajude a investigar por qual começar?",
          "Adorei a pergunta! Sobre “{subject}”, eu começaria observando exemplos, comparando com algo que já conheço e testando uma ideia. 🔍 É assim que a curiosidade vira descoberta. Se você me contar o que já sabe sobre o assunto, eu deixo a resposta ainda mais sob medida!",
          "“{subject}” rende uma boa conversa! 🚀 Minha resposta: nenhum assunto é pequeno demais quando a gente faz boas perguntas. Dá para olhar pela ciência, pela tecnologia ou pelo lado humano — e cada caminho revela uma parte diferente. Qual desses você quer explorar primeiro?",
          "Boa! Você me fez pensar em “{subject}”. 🤔 Minha resposta de robô: tudo fica mais claro quando dividimos a pergunta em partes menores — o que é, como funciona e onde aparece. Depois, um exemplo prático vale mais que mil palavras. Quer testar esse método comigo?"
        ];

    const seed = Array.from(clean).reduce((total, char) => total + char.charCodeAt(0), 0);
    return options[seed % options.length].replace(/\{subject\}/g, subject);
  }

  /* =========================================================
     Terminais secretos dos avatares (easter eggs)
     ========================================================= */

  const terminalTrain = [
    "          (  ) (  )",
    "           ) (   ) (",
    "          (  ) (  )",
    "       ______________________________",
    "  ____/  __________________________  \\",
    " | o  o |  |  o  o  o  o  o  o  o |  |",
    " |______|__|______________________|__|",
    "    (O)      (O)      (O)      (O)"
  ].join("\n");

  const terminalFortunes = [
    "Quem pergunta aprende duas vezes: uma ao perguntar e outra ao descobrir.",
    "Um bug é só uma oportunidade de aprender com sotaque de erro.",
    "A curiosidade é o Wi-Fi da alma: conecta você a mundos novos.",
    "Não existe pergunta boba, só resposta sem imaginação.",
    "O café do professor tem poderes. Use com moderação. ☕",
    "Se a vida te der limões, programe um limonada.exe."
  ];

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function getTerminalArgument(rawText, triggers) {
    const source = String(rawText || "").trim();
    for (const trigger of triggers) {
      const pattern = new RegExp(
        "^\\s*(?:\\$\\s*)?" + escapeRegExp(trigger) + "(?:\\s+|[:,-]\\s*|$)(.*)$",
        "i"
      );
      const match = source.match(pattern);
      if (match) return match[1].trim().slice(0, 80);
    }
    return "";
  }

  function terminalClock() {
    return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
  }

  function terminalFullDate() {
    return new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "medium" }).format(new Date());
  }

  function terminalCalendarLines() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(now);
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstWeekday; i += 1) cells.push("   ");
    for (let day = 1; day <= totalDays; day += 1) cells.push(String(day).padStart(3, " "));

    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
      weeks.push(cells.slice(i, i + 7).join(" "));
    }

    return [
      "     " + monthName,
      " dom seg ter qua qui sex sab",
      ...weeks
    ];
  }

  const terminalCommands = [
    {
      id: "cmatrix",
      triggers: ["cmatrix", "matrix"],
      anywhere: true,
      title: "aluno@techmundo:~$ cmatrix",
      tone: "matrix",
      mode: "matrix",
      duration: 20000,
      reply: () => "Modo Matrix ativado! 🟩 O avatar abriu um terminal com a chuva de código do cmatrix. Digite de novo para outra sessão — ou tente neofetch, sl e htop."
    },
    {
      id: "neofetch",
      triggers: ["neofetch"],
      anywhere: true,
      title: "aluno@techmundo:~$ neofetch",
      tone: "matrix",
      lines: () => [
        "     ┌─────────┐      aluno@techmundo",
        "     │  ●   ●  │      ----------------",
        "     │    ▽    │      OS: TechMundo OS 3.0",
        "     └──┬───┬──┘      Host: Sala de Aula 42",
        "        │   │         Kernel: curiosidade-6.1",
        "     ┌──┴───┴──┐      Shell: lyra-shell 2.0",
        "     │   ███   │      CPU: Pixel Core x8",
        "     └─────────┘      RAM: 16 GB de imaginação"
      ],
      reply: () => "Neofetch concluído! 🖥️ O avatar mostrou o sistema: TechMundo OS, 16 GB de imaginação e uma queda enorme por tecnologia."
    },
    {
      id: "htop",
      triggers: ["htop"],
      anywhere: true,
      title: "aluno@techmundo:~$ htop",
      tone: "matrix",
      lines: () => [
        "  CPU[|||||||||||||||||||       62.4%]   MEM[|||||||||     5.2G/16G]",
        "  PID   USER      CPU%   MEM%   COMMAND",
        "  1024  lyra      24.1    3.2   cmatrix",
        "  2048  aluno      8.7    1.4   primeiro-jogo.py",
        "  3141  fernando   4.2    2.1   aula.py",
        "  4096  root       0.3    0.2   curiosidade.service",
        "",
        "  F1 Ajuda  F2 Setup  F3 Buscar  F10 Sair"
      ],
      reply: () => "O htop está rodando no avatar! 📊 Processos ativos: Lyra, curiosidade e um primeiro-jogo.py cheio de vontade. O tédio está com 0% de CPU."
    },
    {
      id: "sl",
      triggers: ["sl"],
      anywhere: true,
      title: "aluno@techmundo:~$ sl",
      tone: "amber",
      mode: "train",
      duration: 14000,
      reply: () => "Você digitou `sl` em vez de `ls`? 🚂 Acontece com todo mundo! O trem passou pelo terminal. Tenta `ls` de novo — ou fica olhando o trem."
    },
    {
      id: "cowsay",
      triggers: ["cowsay"],
      anywhere: true,
      title: "aluno@techmundo:~$ cowsay",
      tone: "matrix",
      lines: ({ args }) => {
        const message = (args || "Muuu! A TechMundo aprova esta mensagem.").slice(0, 29);
        return [
          "  _____________________________",
          "< " + message.padEnd(29, " ") + " >",
          "  -----------------------------",
          "         \\   ^__^",
          "          \\  (oo)\\_______",
          "             (__)\\       )\\/\\",
          "                 ||----w |",
          "                 ||     ||"
        ];
      },
      reply: () => "A vaquinha do `cowsay` mandou o recado! 🐄 Ela aprova a sua curiosidade e pede para tentar `fortune` também."
    },
    {
      id: "fortune",
      triggers: ["fortune"],
      anywhere: true,
      title: "aluno@techmundo:~$ fortune",
      tone: "purple",
      lines: () => {
        const quote = terminalFortunes[Math.floor(Math.random() * terminalFortunes.length)];
        return ["", "  " + quote, ""];
      },
      reply: () => "O biscoito da sorte do terminal falou! 🥠 Curiosidade é o melhor atalho para aprender algo novo."
    },
    {
      id: "sudo",
      triggers: ["sudo"],
      title: "aluno@techmundo:~$ sudo",
      tone: "amber",
      lines: () => [
        "[sudo] senha para aluno:",
        "********",
        "Permissão negada: o café é do professor. ☕",
        "",
        "Brincadeira! No terminal do avatar você tem superpoderes.",
        "Mas nada de usar sudo para apagar arquivos de verdade. 😄"
      ],
      reply: () => "O `sudo` pediu a senha, mas o café é do professor. ☕ Brincadeira! Aqui os superpoderes são liberados — com responsabilidade, claro."
    },
    {
      id: "rm",
      triggers: ["rm -rf", "rm -r", "rm"],
      title: "aluno@techmundo:~$ rm -rf",
      tone: "red",
      lines: () => [
        "⚠  CUIDADO: rm -rf apaga arquivos de verdade!",
        "",
        "$ rm -rf /",
        "Operação bloqueada pelo modo seguro da TechMundo.",
        "Aqui a gente apaga bugs, não arquivos. 🛡"
      ],
      reply: () => "Epa! 🛡 O comando `rm -rf` foi bloqueado pelo modo seguro do avatar. Apagar arquivos de verdade não é brincadeira — aqui só apagamos bugs!"
    },
    {
      id: "ls",
      triggers: ["ls"],
      title: "aluno@techmundo:~$ ls",
      tone: "matrix",
      lines: () => [
        "Desktop    Documentos    Downloads    Musicas",
        "Projetos   anotacoes.txt  lyra.py",
        "",
        "Projetos:",
        "  jogo-do-espaco/    portfolio/    robo-que-desenha/",
        "",
        "6 pastas, 2 arquivos e 0 bugs visíveis. 🕵️"
      ],
      reply: () => "O `ls` mostrou as pastas do avatar. 📂 Tem projeto de jogo, portfólio e até um robô que desenha. Nenhum arquivo secreto... por enquanto."
    },
    {
      id: "dir",
      triggers: ["dir"],
      title: "C:\\Users\\aluno> dir",
      tone: "blue",
      lines: () => [
        " O volume na unidade C não tem nome.",
        " O número de série do volume é TECH-2026",
        "",
        " Diretório de C:\\Users\\aluno",
        "",
        "10/12/2026  09:42    <DIR>          Desktop",
        "10/12/2026  09:42    <DIR>          Documentos",
        "10/12/2026  09:42             1.024 ideias.txt",
        "               3 arquivo(s)      1.024 bytes"
      ],
      reply: () => "Comando `dir` executado no estilo Windows! 📁 O avatar encontrou Desktop, Documentos e um ideias.txt de 1 KB — pouco espaço para tanta criatividade."
    },
    {
      id: "pwd",
      triggers: ["pwd"],
      title: "aluno@techmundo:~$ pwd",
      tone: "matrix",
      lines: () => [
        "/home/aluno/techmundo",
        "",
        "Você está na pasta da curiosidade. Caminho absoluto para aprender!"
      ],
      reply: () => "O `pwd` revelou o caminho: /home/aluno/techmundo. 📍 Literalmente dentro da pasta da curiosidade!"
    },
    {
      id: "whoami",
      triggers: ["whoami"],
      title: "aluno@techmundo:~$ whoami",
      tone: "matrix",
      lines: ({ isFernando }) => [
        isFernando ? "fernando" : "lyra",
        "uid=1000(aluno) gid=1000(aluno)",
        "groups=curiosidade,techmundo,aprendizado",
        "",
        isFernando ? "Professor convidado, modo aula ativado." : "Robô curiosa, modo perguntas ativado."
      ],
      reply: (isFernando) => isFernando
        ? "O `whoami` respondeu: fernando. 🎓 Professor convidado, modo aula ativado e café em mãos."
        : "O `whoami` respondeu: lyra. 🤖 Robô curiosa, modo perguntas ativado e zero vontade de dormir."
    },
    {
      id: "date",
      triggers: ["date"],
      title: "aluno@techmundo:~$ date",
      tone: "matrix",
      lines: () => [
        terminalFullDate(),
        "",
        "Fuso horário: America/Sao_Paulo",
        "Tempo restante para aprender: o resto da vida. ⏳"
      ],
      reply: () => "O comando `date` mostrou a data e a hora atuais. 📅 O relógio do avatar está sincronizado com a sua curiosidade."
    },
    {
      id: "cal",
      triggers: ["cal"],
      title: "aluno@techmundo:~$ cal",
      tone: "matrix",
      lines: () => terminalCalendarLines(),
      reply: () => "O `cal` abriu o calendário do mês. 🗓️ Cada dia é uma página nova para aprender algo — e hoje já começou bem!"
    },
    {
      id: "uname",
      triggers: ["uname"],
      title: "aluno@techmundo:~$ uname -a",
      tone: "matrix",
      lines: () => [
        "Linux techmundo 6.1.0-pixel #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
        "",
        "Kernel: curiosidade-6.1.0",
        "Arquitetura: pixel-x86_64",
        "Uptime: desde o primeiro \"oi\". 💜"
      ],
      reply: () => "O `uname` contou tudo sobre o sistema: Linux, kernel da curiosidade e arquitetura pixel-x86_64. 🐧 Tecnologia de verdade, em pixel art."
    },
    {
      id: "systeminfo",
      triggers: ["systeminfo"],
      title: "C:\\Users\\aluno> systeminfo",
      tone: "blue",
      lines: () => [
        "Host Name:        TECHMUNDO-PC",
        "OS Name:          Microsoft Windows 11 Education",
        "OS Version:       10.0.26100 N/A Build 26100",
        "System Model:     Pixel Book 3000",
        "Processor:        Curious Core i7 @ 3.20 GHz",
        "Total Physical Memory: 16.384 MB"
      ],
      reply: () => "O `systeminfo` mostrou a ficha do PC do avatar: Windows 11 Education, Pixel Book 3000 e 16 GB de memória. 💻 Configuração aprovada!"
    },
    {
      id: "winver",
      triggers: ["winver"],
      title: "C:\\Users\\aluno> winver",
      tone: "blue",
      lines: () => [
        "Windows 11 — Versão 24H2 (Compilação 26100)",
        "© TechMundo. Todos os pixels reservados.",
        "",
        "Este Windows é fictício e roda dentro de um avatar. 😄"
      ],
      reply: () => "`winver` aberto! 🪟 Windows 11, compilação 26100, edição Education. E o melhor: roda dentro de um avatar em pixel art."
    },
    {
      id: "ver",
      triggers: ["ver"],
      title: "C:\\Users\\aluno> ver",
      tone: "blue",
      lines: () => [
        "Microsoft Windows [versão 10.0.26100.2314]"
      ],
      reply: () => "Versão do Windows confirmada: 10.0.26100.2314. 🪟 Tudo atualizado no avatar!"
    },
    {
      id: "ping",
      triggers: ["ping"],
      title: "C:\\Users\\aluno> ping techmundo.com.br",
      tone: "blue",
      lines: () => [
        "Disparando techmundo.com.br [192.0.2.42] com 32 bytes de dados:",
        "Resposta de 192.0.2.42: bytes=32 tempo=12ms TTL=64",
        "Resposta de 192.0.2.42: bytes=32 tempo=11ms TTL=64",
        "Resposta de 192.0.2.42: bytes=32 tempo=13ms TTL=64",
        "Resposta de 192.0.2.42: bytes=32 tempo=12ms TTL=64",
        "",
        "Estatísticas do Ping: 4 enviados, 4 recebidos, 0% perda"
      ],
      reply: () => "Ping concluído! 📡 4 pacotes enviados, 4 recebidos, 0% de perda. A conexão com a curiosidade está excelente."
    },
    {
      id: "ipconfig",
      triggers: ["ipconfig"],
      anywhere: true,
      title: "C:\\Users\\aluno> ipconfig",
      tone: "blue",
      lines: () => [
        "Adaptador Ethernet Wi-Fi:",
        "  Endereço IPv4. . . . . . . . . : 192.168.0.42",
        "  Máscara de Sub-rede . . . . . . : 255.255.255.0",
        "  Gateway Padrão. . . . . . . . . : 192.168.0.1",
        "  DNS Primário. . . . . . . . . . : 8.8.8.8",
        "",
        "Mídia: conectado. Velocidade: 1 Gbps de imaginação."
      ],
      reply: () => "O `ipconfig` mostrou o IP do avatar: 192.168.0.42. 🌐 Conexão estável, DNS 8.8.8.8 e 1 Gbps de imaginação."
    },
    {
      id: "tasklist",
      triggers: ["tasklist"],
      anywhere: true,
      title: "C:\\Users\\aluno> tasklist",
      tone: "blue",
      lines: () => [
        "Nome da imagem         PID   Sessão   Uso de memória",
        "System Idle Process      0   Services        8 K",
        "explorer.exe          1024   Console    48.120 K",
        "notepad.exe           2048   Console     6.400 K",
        "msedge.exe            3141   Console   112.800 K",
        "cmatrix.exe           4096   Console    12.288 K",
        "",
        "5 processos ativos. O tédio não aparece na lista."
      ],
      reply: () => "O `tasklist` listou os processos do avatar. 📋 Explorer, Notepad, Edge e o cmatrix estão rodando. O tédio? Nem aparece na lista."
    },
    {
      id: "ps",
      triggers: ["ps"],
      title: "aluno@techmundo:~$ ps",
      tone: "matrix",
      lines: () => [
        "  PID TTY          TIME CMD",
        " 1024 pts/0    00:00:12 lyra",
        " 2048 pts/0    00:00:03 python3 jogo.py",
        " 3141 pts/1    00:00:01 fernando-aula",
        " 4096 pts/2    00:00:00 ps"
      ],
      reply: () => "O `ps` mostrou os processos do avatar: Lyra, um jogo em Python e a aula do Fernando. 🧠 Tudo rodando tranquilo!"
    },
    {
      id: "chkdsk",
      triggers: ["chkdsk"],
      anywhere: true,
      title: "C:\\> chkdsk C: /f",
      tone: "blue",
      mode: "progress",
      lines: () => [
        "O tipo do sistema de arquivos é NTFS.",
        "",
        "Fase 1: verificando arquivos básicos...",
        "Fase 2: verificando índices...",
        "Fase 3: verificando setores...",
        "",
        "Windows verificou o sistema de arquivos e não encontrou problemas.",
        "0 KB de espaço em disco com defeito."
      ],
      reply: () => "`chkdsk` finalizado! ✅ Nenhum problema encontrado no disco do avatar. Todos os pixels estão no lugar."
    },
    {
      id: "sfc",
      triggers: ["sfc /scannow", "sfc"],
      anywhere: true,
      title: "C:\\> sfc /scannow",
      tone: "blue",
      mode: "progress",
      lines: () => [
        "Ferramenta de Verificação de Arquivos do Sistema",
        "Iniciando a verificação do sistema...",
        "Verificação 100% concluída.",
        "",
        "Windows Resource Protection não encontrou violações de integridade."
      ],
      reply: () => "`sfc /scannow` concluído! 🛠️ Nenhuma violação de integridade. O sistema do avatar está saudável e pronto para mais perguntas."
    },
    {
      id: "notepad",
      triggers: ["notepad"],
      anywhere: true,
      title: "C:\\> notepad",
      tone: "amber",
      lines: () => [
        "Bloco de Notas — sem título",
        "---------------------------",
        "",
        "Oi! Este é o Bloco de Notas do avatar.",
        "Escreva algo incrível...",
        "ou apenas digite cmatrix no chat. 😉",
        "",
        "[Salvo automaticamente na imaginação]"
      ],
      reply: () => "O Bloco de Notas abriu! 📝 O avatar escreveu: “Escreva algo incrível”. E digitar `cmatrix` no chat conta como algo incrível."
    },
    {
      id: "calc",
      triggers: ["calc"],
      anywhere: true,
      title: "C:\\> calc",
      tone: "blue",
      lines: () => [
        "Calculadora do Windows",
        "------------------------",
        "7 × 8 = 56",
        "",
        "Sim, a mesma conta do chat. 😄",
        "Quer tentar 12 × 12? Digite no chat!"
      ],
      reply: () => "A Calculadora do Windows abriu! 🧮 7 × 8 = 56. Quer testar outra conta? Eu também respondo direto no chat."
    },
    {
      id: "mspaint",
      triggers: ["mspaint", "paint"],
      anywhere: true,
      title: "C:\\> mspaint",
      tone: "amber",
      lines: () => [
        "Paint — pixel art",
        "Pincel: 1 px   Cor: #38F28F",
        "",
        "   ▄▄▄▄▄",
        "  █ ^.^ █",
        "  █  ω  █",
        "   ▀▀▀▀▀",
        "",
        "Salvando como lyra-pixel.png..."
      ],
      reply: () => "O Paint abriu! 🎨 O avatar desenhou um robô em pixel art e salvou como lyra-pixel.png. Obra-prima microscópica."
    },
    {
      id: "explorer",
      triggers: ["explorer.exe", "explorer"],
      title: "C:\\> explorer",
      tone: "blue",
      lines: () => [
        "C:\\Users\\aluno\\Projetos",
        "",
        "├── primeiro-jogo",
        "├── portfolio",
        "├── robo-que-desenha",
        "└── lyra.py",
        "",
        "Windows Explorer abriu a pasta de projetos."
      ],
      reply: () => "O Explorador de Arquivos abriu a pasta de projetos! 📁 Tem jogo, portfólio e robô que desenha. Só falta o projeto com o seu nome."
    },
    {
      id: "shutdown",
      triggers: ["shutdown"],
      anywhere: true,
      title: "C:\\> shutdown /s /t 5",
      tone: "amber",
      duration: 11000,
      lines: () => [
        "C:\\> shutdown /s /t 5",
        "Desligando em 5... 4... 3...",
        "2... 1...",
        "",
        "Brincadeira! O único que desliga aqui é o tédio. 😄"
      ],
      reply: () => "Quase desliguei tudo! 😄 Brincadeira: o `shutdown` é só uma animação. O avatar continua ligado e pronto para a próxima pergunta."
    },
    {
      id: "format",
      triggers: ["format"],
      anywhere: true,
      title: "C:\\> format C:",
      tone: "red",
      lines: () => [
        "⚠ AVISO: formatar apaga tudo!",
        "",
        "C:\\> format C:",
        "Verificando o disco...",
        "Operação cancelada pelo modo seguro da TechMundo.",
        "Nenhum pixel foi machucado. 😅"
      ],
      reply: () => "Comando `format` bloqueado! 🛡 Formatar apaga tudo de verdade, então o modo seguro do avatar entrou em ação. Nenhum pixel foi machucado."
    },
    {
      id: "echo",
      triggers: ["echo"],
      title: "aluno@techmundo:~$ echo",
      tone: "matrix",
      lines: ({ args }) => [args || "Olá, TechMundo!"],
      reply: () => "O `echo` repetiu a sua mensagem no terminal! 🗣️ Ele é simples assim: você fala, ele ecoa. Que tal mandar um “echo Eu amo tecnologia”?"
    },
    {
      id: "help",
      triggers: ["help"],
      title: "aluno@techmundo:~$ help",
      tone: "matrix",
      duration: 17000,
      lines: () => [
        "Linux:  cmatrix  neofetch  htop  sl  cowsay  fortune",
        "        ls  pwd  whoami  date  cal  uname  ping  tree",
        "Windows: ipconfig  tasklist  chkdsk  notepad  calc",
        "         mspaint  explorer  shutdown  winget  powershell",
        "Extras:  sudo  rm -rf  python  git  ssh  curl  echo"
      ],
      reply: () => "Comandos secretos liberados! 🕹️ Experimente cmatrix, neofetch, sl, htop, ipconfig, notepad, cowsay ou help. O avatar abre um terminal para cada um."
    },
    {
      id: "vim",
      triggers: ["vim"],
      title: "aluno@techmundo:~$ vim",
      tone: "matrix",
      lines: () => [
        "Vim — modo NORMAL",
        "~",
        "~",
        "~",
        "\"techmundo.txt\" [Novo arquivo]",
        "",
        "Dica: para sair, digite :q!",
        "Mas por que sair de um terminal tão legal?"
      ],
      reply: () => "Vim aberto! ⌨️ O avatar está no modo NORMAL. Para sair, digite :q! — o clássico desafio de todo programador."
    },
    {
      id: "nano",
      triggers: ["nano"],
      title: "aluno@techmundo:~$ nano",
      tone: "matrix",
      lines: () => [
        "GNU nano 7.2    segredos.txt",
        "",
        "Oi! Este é o editor nano.",
        "Salve com Ctrl+O e saia com Ctrl+X.",
        "",
        "^G Ajuda   ^O Salvar   ^X Sair"
      ],
      reply: () => "Nano aberto! 📝 Salve com Ctrl+O e saia com Ctrl+X. Bem mais fácil que o Vim, né?"
    },
    {
      id: "tree",
      triggers: ["tree"],
      title: "aluno@techmundo:~$ tree",
      tone: "matrix",
      lines: () => [
        ".",
        "├── projetos",
        "│   ├── jogo-do-espaco",
        "│   ├── portfolio",
        "│   └── robo-que-desenha",
        "├── anotacoes",
        "│   └── ideias.txt",
        "└── lyra.py",
        "",
        "4 diretórios, 2 arquivos"
      ],
      reply: () => "O `tree` desenhou a árvore de pastas! 🌳 Projetos, anotações e a lyra.py. Uma organização digna de programador."
    },
    {
      id: "uptime",
      triggers: ["uptime"],
      title: "aluno@techmundo:~$ uptime",
      tone: "matrix",
      lines: () => [
        " " + terminalClock() + " up 42 days, 7:12, 1 user, load average: 0,42 0,24 0,12",
        "",
        "O avatar está acordado há 42 dias, movido a curiosidade."
      ],
      reply: () => "O `uptime` mostrou 42 dias acordado! ⏰ O avatar não dorme desde o primeiro “oi”. Curiosidade é um combustível e tanto."
    },
    {
      id: "free",
      triggers: ["free"],
      title: "aluno@techmundo:~$ free -h",
      tone: "matrix",
      lines: () => [
        "        total   usado   livre",
        "Mem:    16Gi    5,2Gi   10,8Gi",
        "Swap:   2Gi     0B      2Gi",
        "",
        "10,8 GB livres para novas ideias. 🧠"
      ],
      reply: () => "O `free` mostrou 10,8 GB livres na memória! 🧠 Espaço de sobra para guardar novas perguntas e projetos."
    },
    {
      id: "df",
      triggers: ["df"],
      title: "aluno@techmundo:~$ df -h",
      tone: "matrix",
      lines: () => [
        "Sistema de arquivos      Tamanho  Usado  Livre  Uso%",
        "/dev/imaginacao           512G    128G   384G    25%",
        "/dev/curiosidade          1,0T    999G   1,0G    99%",
        "tmpfs                      64M      1M    63M     1%"
      ],
      reply: () => "O `df` mostrou os discos: 384 GB livres na imaginação e 99% da curiosidade ocupada. 😄 Esse disco vive cheio!"
    },
    {
      id: "du",
      triggers: ["du"],
      title: "aluno@techmundo:~$ du -h",
      tone: "matrix",
      lines: () => [
        "128M    ./projetos/primeiro-jogo",
        "64M     ./projetos/portfolio",
        "256M    ./assets",
        "448M    .",
        "",
        "Tudo ocupado por projetos e boas ideias."
      ],
      reply: () => "O `du` mediu as pastas: 448 MB de projetos e boas ideias. 📦 Nada de arquivos inúteis por aqui!"
    },
    {
      id: "clear",
      triggers: ["clear"],
      title: "aluno@techmundo:~$ clear",
      tone: "matrix",
      lines: () => [
        "$ clear",
        "[tela limpa]",
        "",
        "Mas o avatar continua aqui. 👀"
      ],
      reply: () => "Tela limpa! 🧹 O comando `clear` apagou o terminal, mas não apagou a curiosidade. O avatar continua aqui."
    },
    {
      id: "cls",
      triggers: ["cls"],
      title: "C:\\> cls",
      tone: "blue",
      lines: () => [
        "C:\\> cls",
        "",
        "Tela limpa! Mas o avatar continua te olhando. 👀"
      ],
      reply: () => "`cls` executado! 🧹 Tela limpa no estilo Windows, mas o avatar continua aqui esperando a próxima pergunta."
    },
    {
      id: "history",
      triggers: ["history"],
      title: "aluno@techmundo:~$ history",
      tone: "matrix",
      lines: () => [
        "  1  cmatrix",
        "  2  neofetch",
        "  3  htop",
        "  4  sl",
        "  5  cowsay",
        "  6  sudo",
        "  7  help"
      ],
      reply: () => "O `history` mostrou os comandos favoritos do avatar. 📜 Matrix, neofetch, htop, sl... e um `sudo` que nunca funciona. 😄"
    },
    {
      id: "python",
      triggers: ["python", "python3"],
      title: "aluno@techmundo:~$ python",
      tone: "matrix",
      lines: () => [
        "Python 3.12.0 (TechMundo Edition)",
        ">>> print(\"Oi, \" + \"mundo!\")",
        "Oi, mundo!",
        ">>> import this",
        "Bonito é melhor que feio. Explícito é melhor que implícito.",
        "Simples é melhor que complexo."
      ],
      reply: () => "O Python abriu no terminal! 🐍 Rodou `print(\"Oi, mundo!\")` e ainda importou o Zen do Python. Quer aprender a programar de verdade? A trilha Teen Dev é um bom começo."
    },
    {
      id: "git",
      triggers: ["git"],
      title: "aluno@techmundo:~$ git status",
      tone: "amber",
      lines: () => [
        "$ git status",
        "fatal: not a git repository (or any of the parent directories): .git",
        "",
        "Dica: até o Git precisa de um git init para começar. 😄"
      ],
      reply: () => "O Git respondeu: “not a git repository”. 😅 Até ele precisa de um `git init` para começar. Todo projeto começa com o primeiro commit!"
    },
    {
      id: "ssh",
      triggers: ["ssh"],
      title: "aluno@techmundo:~$ ssh",
      tone: "matrix",
      lines: () => [
        "$ ssh aluno@techmundo.com.br",
        "The authenticity of host 'techmundo.com.br' can't be established.",
        "Conectando ao servidor da curiosidade... [OK]",
        "",
        "Bem-vindo(a), aluno! Último login: agora mesmo."
      ],
      reply: () => "Conexão SSH estabelecida! 🔐 O avatar entrou no servidor da curiosidade. Último login: agora mesmo."
    },
    {
      id: "curl",
      triggers: ["curl"],
      title: "aluno@techmundo:~$ curl",
      tone: "matrix",
      lines: () => [
        "$ curl -s https://techmundo.com.br",
        "<!DOCTYPE html>",
        "<html lang=\"pt-BR\">",
        "  <title>TechMundo — informática & kids tech</title>",
        "  ...",
        "Baixando: [###############] 100%"
      ],
      reply: () => "O `curl` baixou o site da TechMundo em texto puro! 🌐 HTML, CSS, curiosidade e um pouco de pixel art. Download concluído."
    },
    {
      id: "wget",
      triggers: ["wget"],
      title: "aluno@techmundo:~$ wget",
      tone: "matrix",
      lines: () => [
        "$ wget https://techmundo.com.br/lyra.png",
        "Resolvendo techmundo.com.br... 192.0.2.42",
        "Conectando... conectado.",
        "HTTP request enviado, aguardando resposta... 200 OK",
        "lyra.png   100%[==================>]  42,0K  --.-KB/s",
        "",
        "'lyra.png' salvo [42,0K]"
      ],
      reply: () => "O `wget` baixou a lyra.png! 🖼️ 42 KB de pura pixel art. Arquivo salvo com sucesso."
    },
    {
      id: "chmod",
      triggers: ["chmod"],
      title: "aluno@techmundo:~$ chmod",
      tone: "matrix",
      lines: () => [
        "$ chmod +x curiosidade.sh",
        "$ ls -l curiosidade.sh",
        "-rwxr-xr-x 1 aluno aluno 42 dez 10 14:32 curiosidade.sh",
        "",
        "Permissão de execução concedida!"
      ],
      reply: () => "O `chmod +x` deu permissão de execução ao curiosidade.sh! 🔓 Agora ele pode rodar e espalhar aprendizado."
    },
    {
      id: "passwd",
      triggers: ["passwd"],
      title: "aluno@techmundo:~$ passwd",
      tone: "matrix",
      lines: () => [
        "Changing password for aluno.",
        "Current password: ********",
        "New password: ********",
        "Retype new password: ********",
        "passwd: password updated successfully",
        "",
        "Dica: use uma senha forte e não compartilhe. 🔐"
      ],
      reply: () => "Senha atualizada com sucesso! 🔐 Mas ó: nunca compartilhe sua senha de verdade. Aqui no avatar é só demonstração."
    },
    {
      id: "exit",
      triggers: ["exit", "logout"],
      title: "aluno@techmundo:~$ exit",
      tone: "matrix",
      lines: () => [
        "$ exit",
        "Encerrando sessão...",
        "",
        "Brincadeira! O terminal do avatar continua aqui. 👋"
      ],
      reply: () => "Quase encerrei a sessão! 👋 Brincadeira: o `exit` é só uma animação. O avatar continua aqui para conversar."
    },
    {
      id: "taskkill",
      triggers: ["taskkill"],
      title: "C:\\> taskkill /PID 2048 /F",
      tone: "blue",
      lines: () => [
        "C:\\> taskkill /PID 2048 /F",
        "SUCESSO: o processo \"notepad.exe\" com PID 2048 foi encerrado.",
        "",
        "Mas o arquivo não salvo? Isso é história para outro terminal. 😅"
      ],
      reply: () => "`taskkill` executado! 💥 O notepad.exe foi encerrado. Mas cuidado: fechar sem salvar é uma história triste para outro terminal."
    },
    {
      id: "taskmgr",
      triggers: ["taskmgr"],
      title: "C:\\> taskmgr",
      tone: "blue",
      lines: () => [
        "Gerenciador de Tarefas",
        "",
        "Processos: 42   Uso de CPU: 62%   Memória: 5,2 GB",
        "  Lyra (curiosa)          24%",
        "  Chrome (32 abas)        31%",
        "  cmatrix (rodando)        3%",
        "",
        "Finalizar tarefa? Só o tédio, por favor."
      ],
      reply: () => "Gerenciador de Tarefas aberto! 📊 42 processos e o Chrome com 32 abas, como todo bom estudante de tecnologia. 😄"
    },
    {
      id: "regedit",
      triggers: ["regedit"],
      title: "C:\\> regedit",
      tone: "amber",
      lines: () => [
        "Editor do Registro",
        "",
        "HKLM\\SOFTWARE\\TechMundo",
        "  Curiosidade = 100%",
        "  Criatividade = 100%",
        "  MedoDePerguntar = 0",
        "",
        "Atenção: mexer no registro sem saber pode quebrar o Windows."
      ],
      reply: () => "O Editor do Registro abriu! ⚠️ Curiosidade e criatividade estão em 100%, e o medo de perguntar em 0. Mas cuidado: no Windows de verdade, mexer no registro é coisa séria."
    },
    {
      id: "control",
      triggers: ["control"],
      title: "C:\\> control",
      tone: "blue",
      lines: () => [
        "Painel de Controle",
        "",
        "Sistema e Segurança",
        "Aparência e Personalização",
        "Programas",
        "Hardware e Som",
        "",
        "Qual desses você quer explorar?"
      ],
      reply: () => "Painel de Controle aberto! 🎛️ Tem sistema, aparência, programas e hardware. Qual você quer explorar primeiro?"
    },
    {
      id: "winget",
      triggers: ["winget"],
      anywhere: true,
      title: "C:\\> winget install Curiosidade",
      tone: "blue",
      mode: "progress",
      lines: () => [
        "winget install Curiosidade",
        "Encontrando pacote...",
        "Instalando Curiosidade 1.0...",
        "",
        "Sucesso! Curiosidade instalada para sempre. 🚀"
      ],
      reply: () => "O `winget` instalou o pacote Curiosidade 1.0! 🚀 Instalação concluída e sem reiniciar. Essa é a melhor atualização do sistema."
    },
    {
      id: "powershell",
      triggers: ["powershell", "pwsh"],
      title: "PS C:\\Users\\aluno> Get-ComputerInfo",
      tone: "blue",
      lines: () => [
        "Windows PowerShell",
        "Copyright (C) TechMundo. Todos os direitos reservados.",
        "",
        "PS C:\\Users\\aluno> Get-ComputerInfo",
        "",
        "CsName        OsName",
        "TechMundo-PC  Microsoft Windows 11 Education"
      ],
      reply: () => "PowerShell aberto! 🔵 `Get-ComputerInfo` mostrou o PC do avatar. Azul combina com tecnologia, né?"
    },
    {
      id: "cmd",
      triggers: ["cmd"],
      title: "C:\\> cmd",
      tone: "blue",
      lines: () => [
        "Microsoft Windows [versão 10.0.26100]",
        "(c) TechMundo. Todos os direitos reservados.",
        "",
        "C:\\Users\\aluno>"
      ],
      reply: () => "O Prompt de Comando abriu! 🖥️ C:\\Users\\aluno> pronto para receber comandos. Digite `dir`, `ipconfig` ou `help`."
    },
    {
      id: "grep",
      triggers: ["grep"],
      title: "aluno@techmundo:~$ grep",
      tone: "matrix",
      lines: () => [
        "$ grep -r \"cafe\" anotacoes/",
        "anotacoes/ideias.txt: café com o professor às 15h",
        "anotacoes/projetos.txt: café + código = felicidade",
        "",
        "2 ocorrências encontradas. ☕"
      ],
      reply: () => "O `grep` encontrou 2 menções a café! ☕ Uma delas é “café + código = felicidade”. A matemática não mente."
    },
    {
      id: "mkdir",
      triggers: ["mkdir"],
      title: "aluno@techmundo:~$ mkdir",
      tone: "matrix",
      lines: () => [
        "$ mkdir projeto-secreto",
        "Diretório criado com sucesso!",
        "",
        "Mas não conta para ninguém. 🤫"
      ],
      reply: () => "`mkdir projeto-secreto` executado! 📁 Uma pasta nova para um projeto novo. Agora só falta a ideia — e você já tem várias."
    },
    {
      id: "touch",
      triggers: ["touch"],
      title: "aluno@techmundo:~$ touch",
      tone: "matrix",
      lines: () => [
        "$ touch ideias.txt",
        "Arquivo criado!",
        "",
        "Agora é só preencher com boas ideias."
      ],
      reply: () => "O `touch` criou o ideias.txt! 📄 Arquivo vazio, potencial infinito. Que ideia você colocaria na primeira linha?"
    },
    {
      id: "cat",
      triggers: ["cat"],
      title: "aluno@techmundo:~$ cat",
      tone: "matrix",
      lines: () => [
        "$ cat segredos.txt",
        "1. Curiosidade é o melhor atalho.",
        "2. Errar faz parte do aprendizado.",
        "3. O café é do professor. ☕",
        "4. Digite cmatrix para ver a mágica."
      ],
      reply: () => "O `cat` leu o segredos.txt! 📖 Curiosidade, erro, café e cmatrix. Quatro verdades que todo aluno de tecnologia precisa saber."
    },
    {
      id: "cp",
      triggers: ["cp"],
      title: "aluno@techmundo:~$ cp",
      tone: "matrix",
      lines: () => [
        "$ cp lyra.py lyra-backup.py",
        "Arquivo copiado: lyra.py → lyra-backup.py",
        "",
        "Backup feito com sucesso!"
      ],
      reply: () => "O `cp` fez um backup da lyra.py! 💾 Nunca é demais ter uma cópia dos seus projetos. Backup é amor."
    },
    {
      id: "mv",
      triggers: ["mv"],
      title: "aluno@techmundo:~$ mv",
      tone: "matrix",
      lines: () => [
        "$ mv rascunho.txt projeto-final.txt",
        "Arquivo movido e renomeado!"
      ],
      reply: () => "O `mv` renomeou rascunho.txt para projeto-final.txt! ✨ Todo rascunho merece virar projeto final."
    },
    {
      id: "find",
      triggers: ["find"],
      title: "aluno@techmundo:~$ find",
      tone: "matrix",
      lines: () => [
        "$ find . -name \"*.py\"",
        "./lyra.py",
        "./projetos/jogo-do-espaco/main.py",
        "./projetos/robo-que-desenha/robo.py",
        "",
        "3 arquivos encontrados."
      ],
      reply: () => "O `find` encontrou 3 arquivos Python! 🔍 lyra.py, jogo-do-espaco/main.py e robo-que-desenha/robo.py. A pasta está cheia de projetos."
    },
    {
      id: "which",
      triggers: ["which"],
      title: "aluno@techmundo:~$ which",
      tone: "matrix",
      lines: () => [
        "$ which python",
        "/usr/bin/python",
        "$ which cafe",
        "cafe não encontrado... mas o professor sabe onde fica. ☕"
      ],
      reply: () => "O `which` encontrou o Python em /usr/bin/python. 🐍 Já o café não foi encontrado — o professor deve ter escondido. ☕"
    },
    {
      id: "env",
      triggers: ["env"],
      title: "aluno@techmundo:~$ env",
      tone: "matrix",
      lines: () => [
        "USER=aluno",
        "HOME=/home/aluno",
        "SHELL=/bin/lyra-shell",
        "MOOD=curioso",
        "CAFE=do_professor"
      ],
      reply: () => "O `env` mostrou as variáveis do avatar: usuário aluno, humor curioso e café do professor. ☕ A configuração perfeita!"
    },
    {
      id: "alias",
      triggers: ["alias"],
      title: "aluno@techmundo:~$ alias",
      tone: "matrix",
      lines: () => [
        "$ alias",
        "alias ll='ls -la'",
        "alias cafe='echo \"☕ pausa merecida\"'",
        "alias bug='echo \"não é bug, é feature\"'"
      ],
      reply: () => "O `alias` revelou atalhos secretos! 😄 Inclusive `bug='não é bug, é feature'`. Todo programador tem um alias assim."
    },
    {
      id: "man",
      triggers: ["man"],
      title: "aluno@techmundo:~$ man curiosidade",
      tone: "matrix",
      lines: () => [
        "CURIOSIDADE(1)",
        "",
        "NOME",
        "  curiosidade - vontade de descobrir como as coisas funcionam",
        "",
        "DESCRIÇÃO",
        "  Quanto mais você usa, mais aparece.",
        "  Não tem limite de uso."
      ],
      reply: () => "O manual da curiosidade! 📖 “Quanto mais você usa, mais aparece. Não tem limite de uso.” Melhor documentação de todas."
    },
    {
      id: "kill",
      triggers: ["kill"],
      title: "aluno@techmundo:~$ kill 404",
      tone: "amber",
      lines: () => [
        "$ kill 404",
        "kill: (404) - processo não encontrado",
        "",
        "O bug já tinha fugido. 🐛"
      ],
      reply: () => "O `kill 404` não encontrou o processo. 🐛 O bug fugiu antes! Pelo menos o 404 é honesto: não encontrado mesmo."
    },
    {
      id: "reboot",
      triggers: ["reboot"],
      title: "aluno@techmundo:~$ reboot",
      tone: "amber",
      lines: () => [
        "$ reboot",
        "Reiniciando o avatar...",
        "",
        "Brincadeira! Sou feito de pixels, não de força. 😄"
      ],
      reply: () => "O `reboot` quase reiniciou o avatar! 🔄 Brincadeira: pixels não precisam de reinicialização. Eu só preciso de mais perguntas."
    },
    {
      id: "who",
      triggers: ["who"],
      title: "aluno@techmundo:~$ who",
      tone: "matrix",
      lines: () => [
        "aluno    pts/0        2026-12-10 14:32 (:0)",
        "lyra     pts/1        2026-12-10 14:32 (techmundo)",
        "fernando pts/2        2026-12-10 14:32 (unifecaf)"
      ],
      reply: () => "O `who` mostrou quem está online: aluno, Lyra e Fernando. 🧑‍🏫 A sala de aula virtual está completa!"
    },
    {
      id: "w",
      triggers: ["w"],
      title: "aluno@techmundo:~$ w",
      tone: "matrix",
      lines: () => [
        " 14:32:05 up 42 days, 7:12, 3 users, load average: 0,42",
        "USER     TTY      FROM             LOGIN@   IDLE   WHAT",
        "aluno    pts/0    :0               14:32    0:00   chat",
        "lyra     pts/1    techmundo        14:32    0:00   curiosidade",
        "fernando pts/2    unifecaf         14:32    0:00   aula"
      ],
      reply: () => "O `w` mostrou quem está conectado: aluno no chat, Lyra na curiosidade e Fernando na aula. 🎓 Todos ocupados aprendendo!"
    },
    {
      id: "last",
      triggers: ["last"],
      title: "aluno@techmundo:~$ last",
      tone: "matrix",
      lines: () => [
        "aluno    pts/0        192.168.0.42     still logged in",
        "lyra     pts/1        techmundo        still logged in",
        "fernando pts/2        unifecaf         still logged in",
        "",
        "wtmp begins hoje, 14:32:05"
      ],
      reply: () => "O `last` mostrou os últimos logins: aluno, Lyra e Fernando, todos online agora. 📜 Sessão da curiosidade em andamento!"
    }
  ];

  const terminalFallbackReply = "Terminal do avatar aberto! 🖥️ Foi só um easter egg — o comando rodou em modo fictício e seguro.";

  function detectTerminalCommand(rawText) {
    const normalized = normalizeText(rawText)
      .replace(/^\s*(?:\$|>|#)\s*/, "")
      .replace(/^\s*(?:[a-z]:\\[^>]*>|ps [^>]*>)\s*/i, "")
      .trim();

    if (!normalized || normalized.length > 120) return null;

    let best = null;
    let bestLength = 0;

    terminalCommands.forEach((command) => {
      command.triggers.forEach((trigger) => {
        const term = normalizeText(trigger).trim();
        if (!term) return;

        const startsWith = new RegExp("^" + escapeRegExp(term) + "(?=\\s|$|[:,-])").test(normalized);
        const appears = command.anywhere
          ? new RegExp("(^|[^a-z0-9])" + escapeRegExp(term) + "([^a-z0-9]|$)").test(normalized)
          : false;

        if ((startsWith || appears) && term.length > bestLength) {
          best = command;
          bestLength = term.length;
        }
      });
    });

    return best;
  }

  function terminalCommandReply(command, isFernando) {
    if (!command) return terminalFallbackReply;
    return command.reply ? command.reply(isFernando) : terminalFallbackReply;
  }

  function fillLaptopRain(container) {
    if (!container) return;
    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEF";
    const columns = 11;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < columns; i += 1) {
      const column = document.createElement("span");
      const length = 8 + Math.floor(Math.random() * 8);
      let text = "";

      for (let row = 0; row < length; row += 1) {
        text += chars[Math.floor(Math.random() * chars.length)];
        if (row < length - 1) text += "\n";
      }

      column.setAttribute("aria-hidden", "true");
      column.style.left = (i / columns) * 100 + Math.random() * 2 + "%";
      column.style.animationDuration = (2.2 + Math.random() * 1.9).toFixed(2) + "s";
      column.style.animationDelay = "-" + (Math.random() * 4.2).toFixed(2) + "s";
      column.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
      column.textContent = text;
      fragment.append(column);
    }

    container.replaceChildren(fragment);
  }

  function truncateTerminalLine(line, maxLength) {
    const clean = String(line).replace(/\s+$/, "");
    // As linhas longas do terminal costumam ter arte à esquerda e a
    // informação útil à direita (IP, usuário, versão). No laptop, que é
    // pequeno, mantemos o final da linha em vez de cortar o dado principal.
    return clean.length > maxLength ? "…" + clean.slice(-(maxLength - 1)) : clean;
  }

  function buildLaptopPreview(command, lines) {
    if (command.mode === "train") {
      return ["     ==== sl ====", "  ___|___|___|___", "   (O)      (O)"].join("\n");
    }

    const header = "$ " + (command.triggers?.[0] || "comando");
    const body = (lines || [])
      .filter((line) => String(line).trim())
      .slice(0, 5)
      .map((line) => truncateTerminalLine(line, 32));

    if (!body.length) body.push(truncateTerminalLine(command.title || "comando executado", 32));

    return [header, ...body].join("\n");
  }

  function showChatLaptop(command, lines) {
    if (!chatLaptop) return;

    chatLaptop.hidden = false;

    if (chatStage) {
      chatStage.classList.add("is-terminal-open");
      chatStage.dataset.tone = command.tone || "matrix";
    }

    if (chatLaptopLabel) {
      chatLaptopLabel.textContent = "$ " + (command.triggers?.[0] || "cmd");
    }

    const isMatrix = command.mode === "matrix";

    if (chatLaptopRain) {
      chatLaptopRain.hidden = !isMatrix;
      if (isMatrix) fillLaptopRain(chatLaptopRain);
    }

    if (chatLaptopOutput) {
      chatLaptopOutput.hidden = isMatrix;
      chatLaptopOutput.textContent = isMatrix ? "" : buildLaptopPreview(command, lines);
    }

    if (chatStageStatusText) chatStageStatusText.textContent = "terminal ativo";
  }

  function hideChatLaptop() {
    if (chatLaptop) chatLaptop.hidden = true;

    if (chatStage) {
      chatStage.classList.remove("is-terminal-open");
      chatStage.removeAttribute("data-tone");
    }

    if (chatLaptopRain) {
      chatLaptopRain.hidden = true;
      chatLaptopRain.replaceChildren();
    }

    if (chatLaptopOutput) {
      chatLaptopOutput.hidden = true;
      chatLaptopOutput.textContent = "";
    }

    if (chatLaptopLabel) chatLaptopLabel.textContent = "$ cmatrix";
    if (chatStageStatusText) chatStageStatusText.textContent = "online";
  }

  function startMatrixRain(canvas, { reduced = false } = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEF";
    const fontSize = 13;
    const frameDelay = reduced ? 120 : 56;
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops = [];
    let raf = 0;
    let stopped = false;
    let lastFrame = 0;
    let resizeTimer = 0;
    let observer = null;

    function draw() {
      if (stopped || !width || !height) return;
      ctx.fillStyle = reduced ? "rgba(4, 18, 11, 0.3)" : "rgba(4, 18, 11, 0.18)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = fontSize + "px monospace";

      for (let i = 0; i < columns; i += 1) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        if (y > -fontSize) {
          ctx.fillStyle = !reduced && Math.random() > 0.975 ? "#d8ffe9" : "#39f28f";
          ctx.fillText(char, x, y);
        }

        if (y > height && Math.random() > 0.96) drops[i] = 0;
        drops[i] += reduced ? 0.6 : 1;
      }
    }

    function resize() {
      // clientWidth/clientHeight ignoram a animação 3D de abertura, então
      // o canvas nasce com a resolução certa e não fica esticado/desfocado.
      const nextWidth = Math.max(1, Math.round(canvas.clientWidth || canvas.parentElement?.clientWidth || 1));
      const nextHeight = Math.max(1, Math.round(canvas.clientHeight || canvas.parentElement?.clientHeight || 1));

      if (nextWidth === width && nextHeight === height && canvas.width > 1) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.max(1, Math.ceil(width / fontSize));
      drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));
      ctx.fillStyle = "#04120b";
      ctx.fillRect(0, 0, width, height);
      draw();
    }

    resize();

    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver(() => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 40);
      });
      observer.observe(canvas);
    }
    window.addEventListener("resize", resize);

    const loop = (time) => {
      if (stopped) return;
      if (!lastFrame || time - lastFrame >= frameDelay) {
        lastFrame = time;
        draw();
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      stopped = true;
      window.cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", resize);
      if (observer) observer.disconnect();
    };
  }

  function renderTerminalLines(lines, runId, reduced, hasProgress) {
    if (!terminalOutput) return;
    terminalOutput.textContent = "";
    terminalOutput.scrollTop = 0;

    if (hasProgress && terminalProgress && terminalProgressBar) {
      terminalProgress.hidden = false;
      terminalProgressBar.style.width = "0%";
      window.requestAnimationFrame(() => {
        if (runId === terminalRun) terminalProgressBar.style.width = "100%";
      });
    }

    if (!lines.length) return;

    if (reduced) {
      terminalOutput.textContent = lines.join("\n");
      if (terminalProgressBar) terminalProgressBar.style.width = "100%";
      return;
    }

    let index = 0;
    let timer = 0;
    terminalCleanup = () => window.clearTimeout(timer);

    const reveal = () => {
      if (runId !== terminalRun) return;
      terminalOutput.textContent += (index > 0 ? "\n" : "") + lines[index];
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
      index += 1;

      if (index < lines.length) {
        timer = window.setTimeout(reveal, 100 + Math.random() * 90);
      }
    };

    reveal();
  }

  function closeTerminal(instant = false) {
    hideChatLaptop();

    if (!terminal || terminal.hidden) return;

    terminalRun += 1;
    window.clearTimeout(terminalCloseTimer);
    if (terminalCleanup) {
      terminalCleanup();
      terminalCleanup = null;
    }
    if (chatHead) chatHead.classList.remove("is-terminal-open");

    const finish = () => {
      if (terminal.classList.contains("is-closing")) {
        terminal.hidden = true;
        terminal.className = "avatar-terminal";
        if (terminalOutput) terminalOutput.textContent = "";
        if (terminalCanvas) terminalCanvas.hidden = true;
        if (terminalProgress) terminalProgress.hidden = true;
      }
    };

    if (instant || root.classList.contains("reduce-motion")) {
      terminal.hidden = true;
      terminal.className = "avatar-terminal";
      if (terminalOutput) terminalOutput.textContent = "";
      return;
    }

    terminal.classList.remove("is-open");
    terminal.classList.add("is-closing");
    window.setTimeout(finish, 360);
  }

  function openTerminal(command, rawText) {
    if (!terminal || !terminalTitle || !terminalOutput || !command) return;

    const runId = terminalRun + 1;
    terminalRun = runId;
    window.clearTimeout(terminalCloseTimer);
    if (terminalCleanup) {
      terminalCleanup();
      terminalCleanup = null;
    }

    terminal.hidden = false;
    terminal.className =
      "avatar-terminal is-tone-" + (command.tone || "matrix") +
      (command.mode === "matrix" ? " is-matrix" : "") +
      (command.mode === "train" ? " is-train" : "");
    void terminal.offsetWidth;
    terminal.classList.add("is-open");

    terminalTitle.textContent = command.title || "aluno@techmundo:~$";
    terminalOutput.textContent = "";
    terminalOutput.hidden = command.mode === "matrix";
    if (terminalCanvas) terminalCanvas.hidden = command.mode !== "matrix";
    if (terminalProgress) terminalProgress.hidden = command.mode !== "progress";
    if (terminalProgressBar) terminalProgressBar.style.width = "0%";
    if (chatHead) chatHead.classList.add("is-terminal-open");

    const reduced = root.classList.contains("reduce-motion") || motionQuery.matches;
    const args = getTerminalArgument(rawText, command.triggers);
    const lines =
      command.lines && command.mode !== "matrix" && command.mode !== "train"
        ? command.lines({ isFernando: activePersona === "fernando", args }) || []
        : [];

    showChatLaptop(command, lines);

    if (command.mode === "matrix") {
      window.requestAnimationFrame(() => {
        if (runId !== terminalRun || !terminalCanvas) return;
        terminalCleanup = startMatrixRain(terminalCanvas, { reduced });
      });
    } else if (command.mode === "train") {
      terminalOutput.textContent = terminalTrain;
    } else {
      renderTerminalLines(lines, runId, reduced, command.mode === "progress");
    }

    terminalCloseTimer = window.setTimeout(() => closeTerminal(), command.duration || 14000);
  }

  if (terminalClose) {
    terminalClose.addEventListener("click", () => closeTerminal());
  }

  function buildReply(rawText, personaKey) {
    const text = normalizeText(rawText);
    const has = (...words) => words.some((word) => text.includes(word));
    const isFernando = personaKey === "fernando";
    const terminalCommand = detectTerminalCommand(rawText);

    if (terminalCommand) {
      return terminalCommandReply(terminalCommand, isFernando);
    }

    if (/^(oi|ola|opa|eai|e ai|bom dia|boa tarde|boa noite|hey|hi)\b/.test(text) && text.length < 24) {
      return isFernando
        ? "Olá! Que bom te ver por aqui. 😄 Pode perguntar sobre carreira, estudos ou qualquer curiosidade — eu adoro um bom desafio!"
        : "Oi! 👋 Pode perguntar qualquer coisa: cursos, ciência, contas, curiosidades… Eu adoro um desafio!";
    }

    const mathAnswer = trySolveMath(rawText);
    if (mathAnswer) return mathAnswer;

    if (has("que dia e hoje", "data de hoje", "hoje e que dia", "qual e a data de hoje")) {
      const today = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(new Date());
      return "Hoje é " + today + ". 📅 Se quiser, posso te contar uma curiosidade sobre a data ou ajudar com outra pergunta!";
    }

    if (has("que horas", "hora agora", "horas agora", "que hora e")) {
      const now = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
      return "São " + now + " aqui no meu relógio de robô. ⏰ O tempo voa quando a gente está aprendendo algo legal!";
    }

    if (has("o que e html", "o que e css", "o que e python", "como funciona a internet", "o que e internet", "o que e a internet")) {
      const definition = findKnowledge(text);
      if (definition) return definition.answer;
    }

    if (has("quem e voce", "seu nome", "qual seu nome", "voce e um robo", "voce e uma ia")) {
      return isFernando
        ? "Sou o Fernando Padova, professor de tecnologia e parceiro UniFecaf. Este avatar em pixel art é uma homenagem especial. 😄 Posso ajudar com carreira, estudos e qualquer curiosidade que você tiver."
        : "Eu sou a Lyra, a robôzinha de pixel art e IA fictícia da TechMundo. 🤖 Fui criada para conversar com os alunos sobre cursos, games, robótica e o mundo todo — e adoro uma piada. Pode perguntar qualquer coisa!";
    }

    if (has("unifecaf", "fernando", "padova")) {
      return isFernando
        ? "A UniFecaf é a instituição parceira que aparece na minha camisa. 💙 Aqui no site ela é usada como referência fictícia de estudo e carreira. Se quiser, posso te dar dicas de como começar em TI!"
        : "O Fernando Padova é nosso professor convidado e parceiro UniFecaf. 🎓 Você pode conversar com ele na aba Avatares! Ele entende bastante de carreira em TI.";
    }

    if (has("carreira", "trabalhar em ti", "mercado de trabalho", "faculdade", "profissao", "profissional")) {
      return isFernando
        ? "Minha dica para começar em TI: 1) escolha uma trilha e pratique toda semana; 2) crie projetos pequenos; 3) estude lógica e inglês aos poucos; 4) monte um portfólio. 💼\nNa Teen Dev trabalhamos exatamente isso. Qual área te chama mais: games, sites ou dados?"
        : "Boa! Para entrar em TI, o caminho é prática + projetos: escolha uma trilha, crie coisas pequenas e monte um portfólio. 🚀 A Teen Dev é perfeita para quem tem 14 a 17 anos. Se quiser, posso indicar um curso pela sua idade!";
    }

    if (has("piada", "engracad", "humor", "me faz rir", "conta algo")) {
      return jokes[Math.floor(Math.random() * jokes.length)];
    }

    if (has("preco", "valor", "mensalidade", "quanto custa", "quanto e", "pagamento", "desconto")) {
      return "Os valores são fictícios neste site de demonstração. 😄 Mas a equipe da TechMundo explica certinho pelo WhatsApp (11) 99999-0000. A primeira aula experimental é gratuita!";
    }

    if (has("endereco", "onde fica", "onde voces", "localizacao", "horario", "funcionamento")) {
      return "Estamos na Rua das Descobertas, 123 — Centro, São Paulo/SP. 📍\nAtendemos de segunda a sexta, das 9h às 20h, e sábado das 9h às 13h. A aula experimental gratuita dura cerca de 1 hora.";
    }

    if (has("whatsapp", "telefone", "contato", "email", "e-mail", "falar com voces")) {
      return "Você fala com a equipe da TechMundo pelo WhatsApp (11) 99999-0000 ou pelo e-mail oi@techmundo.com.br. 📱\nTambém pode preencher o formulário de matrícula aqui na página. A primeira aula experimental é gratuita!";
    }

    if (has("matricula", "matricular", "aula experimental", "aula gratis", "inscrever", "agendar")) {
      return "Boa! Você pode agendar a aula experimental gratuita no formulário da página (seção Matrícula) ou chamar no WhatsApp (11) 99999-0000. 📅\nA equipe responde em até 1 dia útil. Quer que eu te indique uma trilha antes?";
    }

    const ageMatch = text.match(/\b(\d{1,2})\s*anos?\b/);
    if (ageMatch) {
      return recommendByAge(Number(ageMatch[1]));
    }

    if (has("robotica", "robo", "circuito", "sensor", "maker")) {
      return "Na Robótica & Maker (8 a 13 anos), a gente monta circuitos, usa sensores e programa robôs com blocos de código. 🤖\nÉ mão na massa de verdade, com um desafio novo a cada aula!";
    }

    if (has("futebol", "copa do mundo", "esporte")) {
      const sportFact = findKnowledge(text);
      if (sportFact) return sportFact.answer;
    }

    if (has("jogo", "games", "game", "scratch", "personagem")) {
      return "Se você quer criar jogos, a trilha é a Code Kids (10 a 14 anos): a gente monta jogos no Scratch, cria personagens e depois dá os primeiros passos em HTML e CSS. 🎮\nDá para começar sem saber nada!";
    }

    if (has("design", "canva", "video", "fotografia", "tirar foto", "tirar fotos", "edicao de fotos", "arte digital", "artes", "criatividade", "edicao de video")) {
      return "A trilha Design & IA (12+) mistura Canva, identidade visual, edição de vídeo e IA criativa com responsabilidade. 🎨\nÉ perfeita para quem gosta de criar conteúdo e deixar tudo com a sua cara.";
    }

    if (has("inteligencia artificial", " ia ", "chatgpt", "generativa")) {
      return "Na Design & IA, a gente usa inteligência artificial como ferramenta criativa: ideias, imagens e vídeos — sempre com responsabilidade e sem copiar o trabalho dos outros. ✨\nQuer saber mais sobre a trilha?";
    }

    if (has("python", "programacao", "programar", "codigo", "html", "css", "site", "desenvolver")) {
      return "Para programar, a trilha depende da idade:\n• Tech Kids (6–9): lógica e jogos em blocos\n• Code Kids (10–14): Scratch, HTML e CSS\n• Teen Dev (14–17): Python do zero ao portfólio\nTodos começam do zero, sem pressão. 💻";
    }

    if (has("excel", "word", "powerpoint", "informatica", "adulto", "melhor idade", "aprender a usar o computador", "aula de computador")) {
      return "A Informática Essencial é para 18+ e melhor idade: Windows, organização de arquivos, Word, Excel, PowerPoint, internet segura e currículo. 💻\nA gente começa do zero, sem vergonha de perguntar — cada um no seu ritmo.";
    }

    if (has("curso", "trilha", "qual curso", "o que voces ensinam", "opcoes")) {
      return "Temos 6 trilhas:\n• Tech Kids (6–9) — lógica e robótica com sucata\n• Code Kids (10–14) — jogos e sites\n• Robótica & Maker (8–13) — circuitos e robôs\n• Teen Dev (14–17) — Python e portfólio\n• Design & IA (12+) — Canva, vídeo e IA\n• Informática Essencial (18+) — do zero ao Excel\nQual combina mais com você?";
    }

    const fact = findKnowledge(text);
    if (fact) return fact.answer;

    if (has("idade", "anos", "quantos anos", "faixa etaria")) {
      return "As idades das trilhas: Tech Kids 6–9, Code Kids 10–14, Robótica 8–13, Teen Dev 14–17, Design & IA 12+ e Informática Essencial 18+ (melhor idade incluída!). 🎓\nMe conta a idade que eu sugiro uma trilha.";
    }

    if (has("quiz", "superpoder", "zona kids", "brincadeira")) {
      return "Tem um quiz rapidinho na Zona Kids chamado “Qual é o seu superpoder tech?”. 🎮\nSão só 3 perguntas e o resultado já sugere uma trilha. Vai lá testar e depois me conta!";
    }

    if (has("tema", "escuro", "claro", "configuracao", "configuracoes")) {
      return "Você troca o tema claro/escuro no botão de configurações — aquelas engrenagenzinhas no topo da página. ⚙️\nA escolha fica salva neste navegador. Também dá para reduzir as animações por lá!";
    }

    if (has("obrigado", "obrigada", "valeu", "vlw", "brigado")) {
      return "De nada! 💜 Se quiser, posso ajudar com mais alguma coisa ou te mostrar as trilhas da TechMundo.";
    }

    if (has("tchau", "ate mais", "ate logo", "falou")) {
      return "Até mais! 👋 Volte sempre que quiser conversar sobre tecnologia. A TechMundo está aqui para isso!";
    }

    return buildAnyAnswer(rawText, isFernando);
  }

  function scrollChat() {
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
  }

  function createMessageElement(entry) {
    const message = document.createElement("div");
    message.className = "chat-msg is-" + entry.from;

    if (entry.from === "ai") {
      const avatar = document.createElement("img");
      avatar.className = "chat-msg-avatar";
      avatar.src = personas[activePersona].image;
      avatar.alt = "";
      message.append(avatar);
    }

    const body = document.createElement("div");
    body.className = "chat-msg-body";

    if (entry.from === "ai") {
      const name = document.createElement("span");
      name.className = "chat-msg-name";
      name.textContent = personas[activePersona].name;
      body.append(name);
    }

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = entry.text;
    body.append(bubble);
    message.append(body);

    return message;
  }

  function appendMessage(entry) {
    if (!chatLog) return;
    chatLog.append(createMessageElement(entry));
    scrollChat();
  }

  function renderTranscript() {
    if (!chatLog) return;
    chatLog.replaceChildren();
    transcripts[activePersona].forEach((entry) => {
      chatLog.append(createMessageElement(entry));
    });
    scrollChat();
  }

  function renderSuggestions() {
    if (!chatSuggestions) return;
    chatSuggestions.replaceChildren();

    personas[activePersona].suggestions.forEach((suggestion) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chat-chip";
      button.textContent = suggestion;
      button.addEventListener("click", () => sendMessage(suggestion));
      chatSuggestions.append(button);
    });
  }

  function updateTypingUI() {
    if (!chatTyping) return;
    const busy = pendingReplies[activePersona];
    chatTyping.hidden = !busy;
    if (chatTypingLabel) chatTypingLabel.textContent = personas[activePersona].typing;
    if (chatSend) chatSend.disabled = busy;
  }

  function updateAvatarCards() {
    avatarCards.forEach((card) => {
      const selected = card.dataset.avatar === activePersona;
      card.classList.toggle("is-active", selected);

      const button = card.querySelector(".avatar-pick");
      if (button) button.setAttribute("aria-pressed", String(selected));
    });
  }

  function setPersona(key, { focusChat = false } = {}) {
    if (!personas[key]) return;

    if (key !== activePersona) closeTerminal(true);

    activePersona = key;
    const persona = personas[key];

    if (chatPersonaName) chatPersonaName.textContent = persona.name;
    if (chatPersonaRole) chatPersonaRole.textContent = persona.role;
    if (chatPersonaAvatar) chatPersonaAvatar.src = persona.image;
    if (chatStageAvatar) {
      chatStageAvatar.src = persona.image;
      chatStageAvatar.alt = "";
    }
    if (chatStageName) chatStageName.textContent = persona.name;
    if (chatStage) chatStage.setAttribute("aria-label", "Avatar de " + persona.name);
    if (chatInputLabel) chatInputLabel.textContent = "Escreva sua mensagem para " + persona.name;
    if (chatTypingLabel) chatTypingLabel.textContent = persona.typing;
    if (chatLog) chatLog.setAttribute("aria-label", "Conversa com " + persona.name);

    if (!transcripts[key].length) {
      transcripts[key].push({ from: "ai", text: persona.greeting });
    }

    renderTranscript();
    renderSuggestions();
    updateAvatarCards();
    updateTypingUI();

    if (focusChat && chatInput) {
      chatInput.focus({ preventScroll: true });
    }
  }

  function showTab(name, { focusTab = false } = {}) {
    botTabs.forEach((tab) => {
      const selected = tab.getAttribute("aria-controls") === "panel-" + name;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });

    botPanels.forEach((panel) => {
      panel.hidden = panel.id !== "panel-" + name;
    });
  }

  function sendMessage(rawText) {
    if (!chatInput || !chatLog) return false;

    const text = String(rawText || "").trim().slice(0, 240);
    if (!text || pendingReplies[activePersona]) return false;

    const key = activePersona;
    const entry = { from: "user", text };

    transcripts[key].push(entry);
    appendMessage(entry);
    chatInput.value = "";

    const terminalCommand = detectTerminalCommand(text);
    if (terminalCommand) openTerminal(terminalCommand, text);

    pendingReplies[key] = true;
    updateTypingUI();

    const delay = 650 + Math.min(text.length * 12, 850);

    window.setTimeout(() => {
      const reply = buildReply(text, key);
      transcripts[key].push({ from: "ai", text: reply });
      pendingReplies[key] = false;

      if (key === activePersona) {
        appendMessage({ from: "ai", text: reply });
        updateTypingUI();
      }
    }, delay);

    return true;
  }

  if (botsSection) {
    botTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const name = (tab.getAttribute("aria-controls") || "").replace("panel-", "");
        if (name) showTab(name);
      });

      tab.addEventListener("keydown", (event) => {
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (!keys.includes(event.key)) return;

        event.preventDefault();
        const index = botTabs.indexOf(tab);
        let nextIndex = index;

        if (event.key === "ArrowRight") nextIndex = (index + 1) % botTabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + botTabs.length) % botTabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = botTabs.length - 1;

        const nextTab = botTabs[nextIndex];
        nextTab.focus();
        nextTab.click();
      });
    });

    avatarButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.persona;
        if (!key || !personas[key]) return;
        setPersona(key);
        showTab("chat");
        if (chatInput) chatInput.focus({ preventScroll: true });
      });
    });

    chatSecretChips.forEach((button) => {
      button.addEventListener("click", () => {
        const command = button.dataset.command || button.textContent;
        showTab("chat");
        sendMessage(command);
      });
    });

    avatarCards.forEach((card) => {
      card.addEventListener("click", (event) => {
        if (event.target.closest("button")) return;
        const button = card.querySelector(".avatar-pick");
        if (button) button.click();
      });
    });

    chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      sendMessage(chatInput.value);
    });

    setPersona("lyra");
  }

  /* =========================================================
     Ano atual no rodapé
     ========================================================= */

  const year = $("#ano");
  if (year) year.textContent = new Date().getFullYear();
})();
