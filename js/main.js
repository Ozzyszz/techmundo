/* =========================================================
   UniFECAF Sorriso — interações do site
   Componentes adaptados do ReactBits: Aurora (WebGL),
   Spotlight Card, Split Text, Count Up e Magnet.
   ========================================================= */
(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const root = document.documentElement;
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const THEME_KEY = "unifecaf:theme";
  const MOTION_KEY = "unifecaf:motion";

  const readPreference = (key) => {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  };
  const savePreference = (key, value) => {
    try { localStorage.setItem(key, value); } catch (error) { /* modo privado */ }
  };
  const removePreference = (key) => {
    try { localStorage.removeItem(key); } catch (error) { /* modo privado */ }
  };
  const isReduced = () => root.classList.contains("reduce-motion") || reducedQuery.matches;

  /* ---------- tema e movimento ---------- */
  const themeToggle = $("#theme-toggle");
  const metaTheme = $("#meta-theme");
  const settingsDialog = $("#settings-dialog");
  const settingsOpen = $("#settings-open");
  const settingsClose = $("#settings-close");
  const settingsDone = $("#settings-done");
  const settingsReset = $("#settings-reset");
  const themeRadios = $$('input[name="tema"]');
  const motionToggle = $("#motion-toggle");
  let auroraController = null;

  const resolveTheme = (preference) => {
    if (preference === "auto") return darkQuery.matches ? "dark" : "light";
    return preference === "light" ? "light" : "dark";
  };

  function applyTheme(preference, { persist = false } = {}) {
    const safe = ["auto", "light", "dark"].includes(preference) ? preference : "dark";
    const effective = resolveTheme(safe);
    root.dataset.theme = effective;
    root.dataset.themePref = safe;
    if (metaTheme) metaTheme.setAttribute("content", effective === "dark" ? "#050d18" : "#f4f7f1");
    themeRadios.forEach((radio) => { radio.checked = radio.value === safe; });
    if (themeToggle) {
      const next = effective === "dark" ? "claro" : "escuro";
      themeToggle.setAttribute("aria-label", `Alternar para o tema ${next}`);
      themeToggle.setAttribute("title", `Alternar para o tema ${next}`);
    }
    if (persist) savePreference(THEME_KEY, safe);
  }

  function applyMotion(reduced, { persist = false } = {}) {
    root.classList.toggle("reduce-motion", reduced);
    if (motionToggle) motionToggle.checked = reduced;
    if (persist) savePreference(MOTION_KEY, reduced ? "reduced" : "full");
    if (auroraController) auroraController.setPaused(reduced);
  }

  applyTheme(readPreference(THEME_KEY) || "dark");

  const storedMotion = readPreference(MOTION_KEY);
  applyMotion(storedMotion ? storedMotion === "reduced" : reducedQuery.matches);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next, { persist: true });
    });
  }

  darkQuery.addEventListener("change", () => {
    if (root.dataset.themePref === "auto") applyTheme("auto");
  });

  reducedQuery.addEventListener("change", () => {
    if (!readPreference(MOTION_KEY)) applyMotion(reducedQuery.matches);
  });

  themeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) applyTheme(radio.value, { persist: true });
    });
  });

  if (motionToggle) {
    motionToggle.addEventListener("change", () => applyMotion(motionToggle.checked, { persist: true }));
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  }

  if (settingsOpen) settingsOpen.addEventListener("click", () => {
    applyTheme(root.dataset.themePref || "dark");
    applyMotion(root.classList.contains("reduce-motion"));
    openDialog(settingsDialog);
  });

  [settingsClose, settingsDone].forEach((button) => {
    if (button) button.addEventListener("click", () => closeDialog(settingsDialog));
  });

  if (settingsDialog) {
    settingsDialog.addEventListener("click", (event) => {
      if (event.target === settingsDialog) closeDialog(settingsDialog);
    });
  }

  if (settingsReset) {
    settingsReset.addEventListener("click", () => {
      removePreference(THEME_KEY);
      removePreference(MOTION_KEY);
      applyTheme("dark");
      applyMotion(reducedQuery.matches);
      showToast("Preferências restauradas.");
    });
  }

  /* ---------- menu e navegação ---------- */
  const header = $(".site-header");
  const menuToggle = $(".menu-toggle");
  const nav = $("#menu-principal");
  const navLinks = $$(".site-nav a[data-nav]");
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  ["#depoimentos", "#matricula"].forEach((selector) => {
    const extra = $(selector);
    if (extra && !sections.includes(extra)) sections.push(extra);
  });

  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    }
    if (open) {
      const first = navLinks[0];
      if (first && window.matchMedia("(max-width: 1080px)").matches) {
        window.setTimeout(() => first.focus({ preventScroll: true }), 180);
      }
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => setMenu(!document.body.classList.contains("nav-open")));
  }

  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
      setMenu(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("nav-open")) return;
    if (event.target.closest("#menu-principal") || event.target.closest(".menu-toggle")) return;
    setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1080) setMenu(false);
  });

  const toTop = $("#to-top");
  const progressBar = $("#scroll-progress");
  let scrollFrame = 0;

  function updateScrollUI() {
    scrollFrame = 0;
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 18);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
    if (progressBar) {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const percent = height > 0 ? Math.min(100, (y / height) * 100) : 0;
      progressBar.style.width = `${percent}%`;
    }
    const marker = y + Math.min(window.innerHeight * 0.34, 220);
    let current = null;
    sections.forEach((section) => {
      if (section.offsetTop <= marker) current = section;
    });
    navLinks.forEach((link) => {
      const active = current && link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("is-active", Boolean(active));
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function onScroll() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateScrollUI();

  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: isReduced() ? "auto" : "smooth" }));
  }

  /* ---------- reveal (IntersectionObserver) ---------- */
  const revealItems = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -34px" });
    revealItems.forEach((item) => {
      const delay = Number(item.dataset.revealDelay || 0);
      if (delay) item.style.setProperty("--reveal-delay", `${delay}ms`);
      item.classList.add("reveal-ready");
      observer.observe(item);
    });
  }

  /* ---------- split text (ReactBits Split Text adaptado) ---------- */
  function splitWords(element) {
    if (!element) return;
    let index = 0;
    const process = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (!text || !text.trim()) return;
        const fragment = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            fragment.appendChild(document.createTextNode(token));
            return;
          }
          const outer = document.createElement("span");
          outer.className = "split-word";
          const inner = document.createElement("span");
          inner.textContent = token;
          inner.style.setProperty("--word-delay", `${100 + index * 58}ms`);
          index += 1;
          outer.appendChild(inner);
          fragment.appendChild(outer);
        });
        node.parentNode.replaceChild(fragment, node);
        return;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(process);
      }
    };
    Array.from(element.childNodes).forEach(process);
  }

  $$("[data-split]").forEach(splitWords);

  /* ---------- spotlight e magnet ---------- */
  $$(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });

  if (finePointer.matches) {
    $$(".magnetic").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        if (isReduced()) return;
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.12;
        button.style.setProperty("--tx", `${Math.max(-7, Math.min(7, x)).toFixed(2)}px`);
        button.style.setProperty("--ty", `${Math.max(-5, Math.min(5, y)).toFixed(2)}px`);
      });
      button.addEventListener("pointerleave", () => {
        button.style.setProperty("--tx", "0px");
        button.style.setProperty("--ty", "0px");
      });
    });
  }

  const studentCard = $("#student-card");
  const heroStage = $(".hero-stage");
  if (studentCard && heroStage && finePointer.matches) {
    heroStage.addEventListener("pointermove", (event) => {
      if (isReduced()) return;
      const rect = heroStage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      studentCard.style.setProperty("--ry", `${(-9 + x * 10).toFixed(2)}deg`);
      studentCard.style.setProperty("--rx", `${(5 - y * 8).toFixed(2)}deg`);
    });
    heroStage.addEventListener("pointerleave", () => {
      studentCard.style.setProperty("--ry", "-9deg");
      studentCard.style.setProperty("--rx", "5deg");
    });
  }

  /* ---------- contadores ---------- */
  const countNumbers = $$(".stat-number");
  function animateCount(element) {
    const target = Number(element.dataset.count || 0);
    const decimals = Number(element.dataset.decimals || 0);
    if (!Number.isFinite(target)) return;
    if (isReduced()) {
      element.textContent = target.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      return;
    }
    const duration = 1500;
    const start = performance.now();
    const from = 0;
    const format = (value) => value.toLocaleString("pt-BR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = format(from + (target - from) * eased);
      if (progress < 1) window.requestAnimationFrame(tick);
      else element.textContent = format(target);
    };
    window.requestAnimationFrame(tick);
  }
  if (countNumbers.length) {
    if ("IntersectionObserver" in window) {
      const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      countNumbers.forEach((number) => countObserver.observe(number));
    } else {
      countNumbers.forEach(animateCount);
    }
  }

  /* ---------- toast e copiar ---------- */
  const toast = $("#toast");
  let toastTimer = 0;
  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    window.requestAnimationFrame(() => toast.classList.add("is-visible"));
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
      window.setTimeout(() => { toast.hidden = true; }, 260);
    }, 2800);
  }

  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy || "";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
        } else {
          const area = document.createElement("textarea");
          area.value = value;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }
        showToast("Endereço copiado! 💚");
      } catch (error) {
        showToast("Copie o endereço: Rua Mato Grosso, 2253 — Centro.");
      }
    });
  });

  const year = $("#ano");
  if (year) year.textContent = String(new Date().getFullYear());

  const normalize = (value) => (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  /* ---------- aurora (ReactBits, portado para WebGL puro) ---------- */
  (function initAurora() {
    const canvas = $("#aurora-canvas");
    const host = $("#hero-aurora");
    if (!canvas || !host) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power"
    });
    if (!gl) {
      canvas.hidden = true;
      return;
    }

    const vertexSource = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

    const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
out vec4 outColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.05;
  p += (uPointer - 0.5) * vec2(0.16, 0.1);

  float n1 = snoise(p * 1.9 + vec2(t * 1.7, -t * 1.1));
  float n2 = snoise(p * 3.1 + vec2(-t * 1.3, t * 1.9) + n1 * 0.35);
  float n3 = snoise(p * 0.9 + vec2(t * 0.7, t * 0.4));

  float band = 0.0;
  band += smoothstep(0.18, 0.92, 0.5 + 0.5 * sin((p.y + n1 * 0.28 + n2 * 0.1) * 4.6 - t * 2.2));
  band += 0.72 * smoothstep(0.3, 1.0, 0.5 + 0.5 * sin((p.y * 1.7 - n2 * 0.36 + n3 * 0.18) * 3.2 + t * 1.5));
  band = clamp(band, 0.0, 1.25);

  vec3 navy = vec3(0.015, 0.05, 0.12);
  vec3 blue = vec3(0.05, 0.34, 0.61);
  vec3 green = vec3(0.36, 0.86, 0.48);
  vec3 violet = vec3(0.44, 0.36, 0.95);

  vec3 col = mix(navy, blue, smoothstep(0.15, 0.9, n3 * 0.5 + 0.5));
  col = mix(col, green, band * 0.62);
  col = mix(col, violet, smoothstep(0.55, 1.1, n1 * 0.5 + 0.5) * 0.32);

  vec2 glowCenter = vec2(0.7 * aspect, 0.18);
  float glow = exp(-length(p - glowCenter) * 1.8);
  col += blue * glow * 0.5;

  float alpha = smoothstep(0.0, 0.16, uv.y) * (1.0 - smoothstep(0.62, 1.0, uv.y));
  alpha *= 0.92;
  alpha *= 0.5 + 0.5 * smoothstep(-0.2, 0.35, uv.x) * smoothstep(1.2, 0.65, uv.x);

  float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  outColor = vec4(col + dither, alpha);
}`;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Aurora shader:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertexShader || !fragmentShader) {
      canvas.hidden = true;
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      canvas.hidden = true;
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Aurora program:", gl.getProgramInfoLog(program));
      canvas.hidden = true;
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, "uResolution"),
      time: gl.getUniformLocation(program, "uTime"),
      pointer: gl.getUniformLocation(program, "uPointer")
    };

    const state = {
      width: 0,
      height: 0,
      time: 0,
      last: 0,
      raf: 0,
      paused: isReduced(),
      visible: true,
      px: 0.5,
      py: 0.5,
      tx: 0.5,
      ty: 0.5
    };

    const draw = (now) => {
      if (now !== undefined) {
        const delta = state.last ? Math.min(64, now - state.last) : 16;
        state.last = now;
        state.time += delta * 0.001;
        state.px += (state.tx - state.px) * 0.035;
        state.py += (state.ty - state.py) * 0.035;
      }
      gl.uniform1f(uniforms.time, state.time);
      gl.uniform2f(uniforms.pointer, state.px, state.py);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now) => {
      state.raf = 0;
      if (state.paused || !state.visible || document.hidden) return;
      draw(now);
      state.raf = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (state.raf || state.paused || !state.visible || document.hidden) return;
      state.last = 0;
      state.raf = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      if (state.raf) window.cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.last = 0;
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (width === state.width && height === state.height) return;
      state.width = width;
      state.height = height;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.resolution, width, height);
      draw();
    };

    resize();

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(() => {
        resize();
        if (state.paused) draw();
      });
      resizeObserver.observe(host);
    } else {
      window.addEventListener("resize", resize);
    }

    window.addEventListener("pointermove", (event) => {
      if (!finePointer.matches) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.tx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      state.ty = Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height));
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          state.visible = entry.isIntersecting;
          if (state.visible) start();
          else stop();
        });
      }, { rootMargin: "120px" });
      visibilityObserver.observe(host);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    auroraController = {
      setPaused(paused) {
        state.paused = paused;
        if (paused) {
          stop();
          draw();
        } else {
          start();
        }
      }
    };

    if (state.paused) draw();
    else start();
  })();

  /* ---------- filtros de curso ---------- */
  const courseGrid = $("#course-grid");
  const courseCards = $$(".course-card", courseGrid || document);
  const courseChips = $$(".filter-chip");
  const courseSearchInput = $("#course-search");
  const courseCount = $("#course-count");
  const courseEmpty = $("#course-empty");
  const courseClear = $("#course-clear");
  let activeCourseFilter = "todos";
  let courseSearchTerm = "";

  const courseIndex = new Map(courseCards.map((card) => [
    card,
    normalize(`${card.dataset.course || ""} ${card.textContent || ""}`)
  ]));

  function applyCourseFilters() {
    if (!courseCards.length) return;
    const term = normalize(courseSearchTerm);
    let visible = 0;
    courseCards.forEach((card) => {
      const matchesCategory = activeCourseFilter === "todos" || card.dataset.category === activeCourseFilter;
      const matchesSearch = !term || courseIndex.get(card).includes(term);
      const show = matchesCategory && matchesSearch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (courseCount) {
      courseCount.textContent = `${visible} ${visible === 1 ? "curso encontrado" : "cursos encontrados"}`;
    }
    if (courseEmpty) courseEmpty.hidden = visible !== 0;
  }

  courseChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCourseFilter = chip.dataset.filter || "todos";
      courseChips.forEach((item) => {
        const selected = item === chip;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      applyCourseFilters();
    });
  });

  if (courseSearchInput) {
    let searchTimer = 0;
    courseSearchInput.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        courseSearchTerm = courseSearchInput.value;
        applyCourseFilters();
      }, 90);
    });
  }

  if (courseClear) {
    courseClear.addEventListener("click", () => {
      activeCourseFilter = "todos";
      courseSearchTerm = "";
      if (courseSearchInput) courseSearchInput.value = "";
      courseChips.forEach((chip) => {
        const selected = chip.dataset.filter === "todos";
        chip.classList.toggle("is-active", selected);
        chip.setAttribute("aria-pressed", String(selected));
      });
      applyCourseFilters();
    });
  }

  applyCourseFilters();

  const courseSelect = $("#curso");
  $$(".course-link").forEach((button) => {
    button.addEventListener("click", () => {
      const course = button.dataset.course || "";
      if (courseSelect && course) {
        const option = Array.from(courseSelect.options).find((item) => item.value === course || item.textContent.trim() === course);
        if (option) courseSelect.value = option.value || option.textContent.trim();
      }
      const target = $("#matricula");
      if (target) target.scrollIntoView({ behavior: isReduced() ? "auto" : "smooth", block: "start" });
      showToast(`${course || "Curso"} pré-selecionado. 💚`);
      window.setTimeout(() => {
        const nameField = $("#nome");
        if (nameField) nameField.focus({ preventScroll: true });
      }, isReduced() ? 60 : 650);
    });
  });

  /* ---------- depoimentos ---------- */
  const testimonialTrack = $("#testimonial-track");
  if (testimonialTrack) {
    const scrollTrack = (direction) => {
      const card = testimonialTrack.querySelector(".testimonial-card");
      const gap = 16;
      const distance = Math.max(260, (card ? card.getBoundingClientRect().width : 320) + gap);
      testimonialTrack.scrollBy({ left: direction * distance, behavior: isReduced() ? "auto" : "smooth" });
    };
    const prev = $("#testimonial-prev");
    const next = $("#testimonial-next");
    if (prev) prev.addEventListener("click", () => scrollTrack(-1));
    if (next) next.addEventListener("click", () => scrollTrack(1));
    testimonialTrack.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollTrack(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollTrack(-1);
      }
    });
  }

  /* ---------- FAQ ---------- */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    const button = $(".faq-q", item);
    if (!button) return;
    button.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        const otherButton = $(".faq-q", other);
        const open = other === item && willOpen;
        other.classList.toggle("open", open);
        if (otherButton) otherButton.setAttribute("aria-expanded", String(open));
      });
    });
  });

  /* ---------- teste vocacional ---------- */
  const quizDialog = $("#quiz-dialog");
  const quizOpen = $("#quiz-open");
  const quizClose = $("#quiz-close");
  const quizView = $("#quiz-view");
  const quizResult = $("#quiz-result");
  const quizStepLabel = $("#quiz-step-label");
  const quizQuestion = $("#quiz-question");
  const quizOptions = $("#quiz-options");
  const quizProgress = $$(".quiz-progress span");
  const quizResultBadge = $("#quiz-result-badge");
  const quizResultTitle = $("#quiz-result-title");
  const quizResultText = $("#quiz-result-text");
  const quizResultCourses = $("#quiz-result-courses");
  const quizResultCta = $("#quiz-result-cta");
  const quizRestart = $("#quiz-restart");

  const quizQuestions = [
    {
      question: "O que mais te dá energia?",
      options: [
        { area: "tecnologia", label: "Resolver problemas com lógica e tecnologia" },
        { area: "saude", label: "Cuidar de pessoas e da saúde" },
        { area: "educacao", label: "Ensinar, inspirar e transformar" },
        { area: "gestao", label: "Organizar, liderar e fazer acontecer" },
        { area: "criatividade", label: "Criar, imaginar e comunicar" }
      ]
    },
    {
      question: "Como você gosta de aprender?",
      options: [
        { area: "tecnologia", label: "Explorando ferramentas digitais e projetos" },
        { area: "saude", label: "Com prática, ciência e contato humano" },
        { area: "educacao", label: "Trocando conhecimento com pessoas" },
        { area: "gestao", label: "Com metas, números e resultados" },
        { area: "criatividade", label: "Com liberdade para experimentar" }
      ]
    },
    {
      question: "Que futuro combina com você?",
      options: [
        { area: "tecnologia", label: "Trabalhar com inovação e soluções digitais" },
        { area: "saude", label: "Melhorar a vida e o bem-estar das pessoas" },
        { area: "educacao", label: "Transformar a educação e o futuro" },
        { area: "gestao", label: "Liderar negócios e tomar decisões" },
        { area: "criatividade", label: "Viver de ideias, marcas e espaços" }
      ]
    }
  ];

  const quizAreas = {
    tecnologia: {
      title: "Tecnologia",
      text: "Você gosta de resolver problemas, criar soluções e entender como as coisas funcionam. A tecnologia pode ser o seu caminho — e o polo de Sorriso acompanha você desde o primeiro código.",
      courses: [
        { name: "Análise e Desenvolvimento de Sistemas", note: "Tecnólogo · EAD" },
        { name: "Ciência de Dados", note: "Tecnólogo · EAD" },
        { name: "Engenharia da Computação", note: "Bacharelado · Semipresencial" }
      ],
      cta: "Quero conversar sobre cursos de Tecnologia"
    },
    saude: {
      title: "Saúde",
      text: "Você se importa com o bem-estar das pessoas e quer fazer diferença de perto. A área da saúde combina ciência, cuidado e propósito — com práticas que aproximam teoria e atendimento.",
      courses: [
        { name: "Biomedicina", note: "Bacharelado · Semipresencial" },
        { name: "Farmácia", note: "Bacharelado · Semipresencial" },
        { name: "Nutrição", note: "Bacharelado · Semipresencial" }
      ],
      cta: "Quero conversar sobre cursos de Saúde"
    },
    educacao: {
      title: "Educação",
      text: "Você acredita no poder de ensinar e transformar vidas. Cursos de educação preparam para atuar com pessoas, escolas e comunidades — com espaço para propósito e criatividade.",
      courses: [
        { name: "Pedagogia", note: "Licenciatura · Semipresencial" },
        { name: "Educação Física", note: "Licenciatura / Bacharelado · Semipresencial" }
      ],
      cta: "Quero conversar sobre cursos de Educação"
    },
    gestao: {
      title: "Gestão",
      text: "Você enxerga oportunidades, gosta de organizar e tomar decisões. A área de gestão prepara para liderar negócios, cuidar de números e transformar ideias em resultados.",
      courses: [
        { name: "Ciências Contábeis", note: "Bacharelado · EAD" },
        { name: "Marketing", note: "Tecnólogo · EAD" }
      ],
      cta: "Quero conversar sobre cursos de Gestão"
    },
    criatividade: {
      title: "Criatividade",
      text: "Você tem ideias, sensibilidade e vontade de criar. Design e criatividade unem estética, estratégia e comunicação para dar forma a marcas, espaços e experiências.",
      courses: [
        { name: "Design Gráfico", note: "Tecnólogo · EAD" },
        { name: "Design de Interiores", note: "Tecnólogo · Semipresencial" }
      ],
      cta: "Quero conversar sobre Design e Criatividade"
    }
  };

  let quizIndex = 0;
  let quizAnswers = [];

  function renderQuizQuestion() {
    if (!quizQuestion || !quizOptions) return;
    const current = quizQuestions[quizIndex];
    quizStepLabel.textContent = `Pergunta ${quizIndex + 1} de ${quizQuestions.length}`;
    quizQuestion.textContent = current.question;
    quizProgress.forEach((span, index) => span.classList.toggle("is-active", index <= quizIndex));
    quizOptions.innerHTML = "";
    current.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.innerHTML = `<span class="quiz-option-key" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span>${option.label}</span>`;
      button.addEventListener("click", () => {
        quizAnswers.push(option.area);
        if (quizIndex < quizQuestions.length - 1) {
          quizIndex += 1;
          renderQuizQuestion();
          const nextOption = quizOptions.querySelector(".quiz-option");
          if (nextOption) nextOption.focus();
        } else {
          showQuizResult();
        }
      });
      quizOptions.appendChild(button);
    });
  }

  function showQuizResult() {
    if (!quizResult || !quizView) return;
    const scores = {};
    quizAnswers.forEach((area) => { scores[area] = (scores[area] || 0) + 1; });
    let winner = quizAnswers[0] || "tecnologia";
    Object.keys(scores).forEach((area) => {
      if (scores[area] > (scores[winner] || 0)) winner = area;
    });
    const result = quizAreas[winner] || quizAreas.tecnologia;
    quizResultBadge.textContent = "Seu match";
    quizResultTitle.textContent = result.title;
    quizResultText.textContent = result.text;
    quizResultCourses.innerHTML = "";
    result.courses.forEach((course) => {
      const card = document.createElement("div");
      card.className = "quiz-result-course";
      const name = document.createElement("strong");
      name.textContent = course.name;
      const note = document.createElement("span");
      note.textContent = course.note;
      card.append(name, note);
      quizResultCourses.appendChild(card);
    });
    const message = `Olá! Fiz o teste vocacional do site da UniFECAF Sorriso e meu resultado foi ${result.title}. ${result.cta}.`;
    if (quizResultCta) quizResultCta.href = `https://wa.me/5566996600355?text=${encodeURIComponent(message)}`;
    quizView.hidden = true;
    quizResult.hidden = false;
    if (quizDialog) quizDialog.setAttribute("aria-labelledby", "quiz-result-title");
    window.setTimeout(() => {
      const focusTarget = quizResultCta || quizResultTitle;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, 40);
  }

  function resetQuiz() {
    quizIndex = 0;
    quizAnswers = [];
    if (quizView) quizView.hidden = false;
    if (quizResult) quizResult.hidden = true;
    if (quizDialog) quizDialog.setAttribute("aria-labelledby", "quiz-title");
    renderQuizQuestion();
  }

  if (quizOpen) {
    quizOpen.addEventListener("click", () => {
      resetQuiz();
      openDialog(quizDialog);
      window.setTimeout(() => {
        const firstOption = quizOptions ? quizOptions.querySelector(".quiz-option") : null;
        if (firstOption) firstOption.focus({ preventScroll: true });
      }, 80);
    });
  }

  if (quizClose) quizClose.addEventListener("click", () => closeDialog(quizDialog));
  if (quizRestart) {
    quizRestart.addEventListener("click", () => {
      resetQuiz();
      window.setTimeout(() => {
        const firstOption = quizOptions ? quizOptions.querySelector(".quiz-option") : null;
        if (firstOption) firstOption.focus({ preventScroll: true });
      }, 30);
    });
  }
  if (quizDialog) {
    quizDialog.addEventListener("click", (event) => {
      if (event.target === quizDialog) closeDialog(quizDialog);
    });
  }

  /* ---------- mentores digitais ---------- */
  const chatLog = $("#chat-log");
  const chatForm = $("#chat-form");
  const chatInput = $("#chat-input");
  const chatSuggestions = $("#chat-suggestions");
  const chatTyping = $("#chat-typing");
  const chatTypingLabel = $("#chat-typing-label");
  const chatStage = $("#chat-stage");
  const chatStageAvatar = $("#chat-stage-avatar");
  const chatStageName = $("#chat-stage-name");
  const chatStageStatus = $("#chat-stage-status");
  const chatPersonaAvatar = $("#chat-persona-avatar");
  const chatPersonaName = $("#chat-persona-name");
  const chatPersonaRole = $("#chat-persona-role");
  const chatPersonaStatus = $("#chat-persona-status");
  const personaButtons = $$(".persona-btn");

  const terminal = $("#avatar-terminal");
  const terminalOutput = $("#terminal-output");
  const terminalCanvas = $("#terminal-canvas");
  const terminalProgress = $("#terminal-progress");
  const terminalClose = $("#terminal-close");
  const terminalTitle = $("#terminal-title");
  const chatLaptop = $("#chat-laptop");
  const chatLaptopRain = $("#chat-laptop-rain");
  const chatLaptopOutput = $("#chat-laptop-output");
  const chatLaptopLabel = $("#chat-laptop-label");

  const waLink = (message) => `https://wa.me/5566996600355?text=${encodeURIComponent(message)}`;

  const chatPersonas = {
    lyra: {
      name: "Lyra",
      role: "Mentora digital · cursos e matrícula",
      avatar: "assets/mentor-lyra.svg",
      greeting: "Oi! Eu sou a <strong>Lyra</strong>, mentora digital da UniFECAF Sorriso. 💚<br>Posso ajudar você a encontrar um curso, entender as modalidades ou dar o próximo passo. O que você quer descobrir?",
      suggestions: ["Quais cursos vocês têm?", "Como funciona o EAD?", "Onde fica o polo?", "Quero falar com o polo"]
    },
    fernando: {
      name: "Prof. Fernando",
      role: "Mentor digital · carreira e tecnologia",
      avatar: "assets/mentor-fernando.svg",
      greeting: "Olá! Sou o <strong>Prof. Fernando</strong>, mentor digital deste site. Falo de carreira, tecnologia e do que o mercado espera de quem está começando.<br>Pode perguntar sem medo. 😉",
      suggestions: ["Como começo em tecnologia?", "O curso tem prática?", "Como montar um portfólio?", "Qual curso combina comigo?"]
    }
  };

  const chatState = {
    current: "lyra",
    history: { lyra: [], fernando: [] },
    pending: { lyra: 0, fernando: 0 }
  };

  const hasAny = (text, terms) => terms.some((term) => text.includes(term));

  function buildLyraReply(raw) {
    const message = normalize(raw);
    const poloLink = `<a href="${waLink("Olá! Vim pelo site da UniFECAF Sorriso e quero falar com o polo.")}" target="_blank" rel="noopener">WhatsApp do polo</a>`;

    if (hasAny(message, ["endereco", "onde fica", "onde e o polo", "localizacao", "rua mato grosso", "como chegar", "polo de sorriso"])) {
      return `O polo fica na <strong>Rua Mato Grosso, 2253 — Centro, Sorriso/MT</strong>, CEP 78896-013.<br>É pertinho do centro e o atendimento acontece com hora marcada pela equipe. <a href="https://www.google.com/maps/search/?api=1&amp;query=UniFECAF+Sorriso+Rua+Mato+Grosso+2253" target="_blank" rel="noopener">Ver no mapa</a>.`;
    }

    if (hasAny(message, ["whatsapp", "telefone", "numero", "contato", "falar com alguem", "atendimento", "falar com o polo", "pessoa"])) {
      return `O canal mais rápido é o WhatsApp <strong>(66) 99660-0355</strong>.<br><a href="${waLink("Olá! Vim pelo site da UniFECAF Sorriso e quero falar com o polo.")}" target="_blank" rel="noopener">Abrir conversa no WhatsApp</a><br>Se preferir, o e-mail é unifecaf.sorriso@msdeducacao.com.br.`;
    }

    if (hasAny(message, ["valor", "preco", "mensalidade", "quanto custa", "bolsa", "desconto", "financiamento", "fies", "prouni", "gratuito"])) {
      return `Os valores, bolsas e formas de pagamento mudam conforme o curso e o período. Para não te passar uma informação desatualizada, o ideal é falar direto com o polo: ${poloLink}.<br>A equipe também explica campanhas e descontos vigentes.`;
    }

    if (hasAny(message, ["matricula", "matricular", "inscricao", "documentos", "vestibular", "enem", "transferencia", "reingresso", "como entro", "forma de ingresso"])) {
      return `O caminho é simples: escolha o curso, fale com o polo e receba a lista de documentos. A equipe acompanha prazos, condições e o início das aulas.<br>Você também pode preencher o <a href="#matricula">formulário de interesse</a> e continuar no WhatsApp. Para regras de ENEM, transferência ou reingresso, confirme com o polo — ${poloLink}.`;
    }

    if (hasAny(message, ["ead", "semipresencial", "presencial", "aula", "plataforma", "online", "flexibilidade", "como funciona", "estudar"])) {
      return `A UniFECAF trabalha com <strong>EAD</strong> e <strong>semipresencial</strong>.<br>No EAD, você estuda pela plataforma online, com videoaulas, materiais e atividades. No semipresencial, além da plataforma, existem encontros e práticas no polo.<br>A modalidade varia conforme o curso — confirme a oferta com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["mec", "reconhecid", "autoriz", "nota", "diploma", "certificado"])) {
      return `A UniFECAF aparece com <strong>nota 4 no MEC</strong> em indicadores públicos. Para o seu curso, vale confirmar a autorização e os indicadores atualizados nos canais oficiais e com o polo.<br>O diploma de um curso reconhecido tem validade nacional. ${poloLink}.`;
    }

    if (hasAny(message, ["duracao", "quanto tempo", "quantos anos", "semestres", "termina"])) {
      return `A duração depende do curso e da modalidade — tecnólogos costumam ser mais curtos, enquanto bacharelados e licenciaturas levam mais tempo.<br>Como a oferta pode mudar, confirme a grade e o tempo de conclusão com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["tecnologia", "programacao", "desenvolvimento", "software", "dados", "computacao", "engenharia", "ads", " ti "])) {
      return `Na área de tecnologia, o polo trabalha com <strong>Análise e Desenvolvimento de Sistemas</strong>, <strong>Ciência de Dados</strong> e <strong>Engenharia da Computação</strong>.<br>ADS e Ciência de Dados são tecnólogos com foco em mercado; Engenharia é bacharelado e aprofunda hardware e software.<br>Veja os detalhes em <a href="#cursos">Cursos</a> ou fale com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["saude", "biomedicina", "farmacia", "nutricao", "clinica", "doenca"])) {
      return `Na área de saúde, temos <strong>Biomedicina</strong>, <strong>Farmácia</strong> e <strong>Nutrição</strong>, com formação voltada para cuidado, ciência e prática.<br>As modalidades e os laboratórios disponíveis devem ser confirmados com o polo. Veja mais em <a href="#cursos">Cursos</a> ou chame a equipe: ${poloLink}.`;
    }

    if (hasAny(message, ["educacao", "pedagogia", "professor", "ensinar", "escola", "educacao fisica", "licenciatura"])) {
      return `Na educação, o polo oferece <strong>Pedagogia</strong> e <strong>Educação Física</strong> (licenciatura e bacharelado).<br>São cursos para quem quer trabalhar com pessoas, ensino, esporte e transformação social. Veja os detalhes em <a href="#cursos">Cursos</a> ou converse com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["gestao", "contabeis", "contabilidade", "marketing", "administracao", "negocios", "empresa"])) {
      return `Na área de gestão, temos <strong>Ciências Contábeis</strong> e <strong>Marketing</strong>.<br>É um caminho para quem gosta de estratégia, números, marcas e decisões. Veja os detalhes em <a href="#cursos">Cursos</a> ou fale com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["design", "grafico", "interiores", "criatividade", "criativo", "arte"])) {
      return `Na área criativa, o polo oferece <strong>Design Gráfico</strong> e <strong>Design de Interiores</strong>.<br>São cursos para transformar ideias em marcas, peças, ambientes e experiências. Veja mais em <a href="#cursos">Cursos</a> ou chame o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["qual curso", "nao sei", "indeciso", "vocacao", "teste", "combina comigo", "me ajuda a escolher"])) {
      return `Sem problema! Se ainda estiver em dúvida, o <a href="#cursos">teste vocacional</a> tem 3 perguntas rápidas e sugere uma área.<br>Se preferir, me conte o que você gosta de fazer: tecnologia, cuidar de pessoas, ensinar, organizar números ou criar ideias?`;
    }

    if (hasAny(message, ["cursos", "curso", "graduacao", "faculdade", "areas", "opcoes", "catalogo"])) {
      return `O polo cobre cinco grandes áreas:<br><strong>Tecnologia</strong> · ADS, Ciência de Dados e Engenharia da Computação<br><strong>Saúde</strong> · Biomedicina, Farmácia e Nutrição<br><strong>Educação</strong> · Pedagogia e Educação Física<br><strong>Gestão</strong> · Ciências Contábeis e Marketing<br><strong>Criatividade</strong> · Design Gráfico e Design de Interiores<br>Veja a lista completa em <a href="#cursos">Cursos</a>. A oferta pode variar — confirme com o polo.`;
    }

    if (hasAny(message, ["quem e voce", "seu nome", "voce e um robo", "robo", "voce e uma ia"])) {
      return `Sou a <strong>Lyra</strong>, uma mentora digital demonstrativa deste site. Ajudo a explorar cursos, modalidades e o processo de matrícula.<br>Não substituo o atendimento oficial: para valores, regras acadêmicas e matrícula, fale com o polo. ${poloLink}.`;
    }

    if (hasAny(message, ["obrigad", "valeu", "brigad", "agradeco"])) {
      return `Por nada! 💚 Se precisar de mais alguma coisa, estou por aqui. E quando quiser falar com uma pessoa de verdade, o polo está a um WhatsApp de distância: ${poloLink}.`;
    }

    if (/^(oi|ola|opa|eai|e ai|bom dia|boa tarde|boa noite|tudo bem|tudo bom)\b/.test(message) && message.length < 30) {
      return `Oi! Que bom te ver por aqui. 💚<br>Quer explorar os cursos, entender como funciona o EAD ou falar com o polo de Sorriso?`;
    }

    return `Boa pergunta! Eu consigo ajudar com <strong>cursos, modalidades, matrícula, endereço e contato</strong>.<br>Para valores, regras acadêmicas ou uma resposta oficial, o polo é o melhor caminho: ${poloLink}. Você também pode ver os cursos em <a href="#cursos">Cursos</a>.`;
  }

  function buildFernandoReply(raw) {
    const message = normalize(raw);
    const poloLink = `<a href="${waLink("Olá! Vim pelo site da UniFECAF Sorriso e quero conversar sobre carreira e tecnologia.")}" target="_blank" rel="noopener">WhatsApp do polo</a>`;

    if (hasAny(message, ["comecar", "comeco", "iniciar", "primeiro passo", "por onde", "programacao", "programar", "dev", "desenvolvedor", "tecnologia", " ti "])) {
      return `Meu conselho: comece pela <strong>base</strong>, não pela ferramenta da moda.<br>1. Lógica e lógica de programação.<br>2. Uma linguagem (Python ou JavaScript).<br>3. Projetos pequenos, um por vez.<br>ADS é um caminho mais direto para o mercado; Engenharia da Computação aprofunda hardware e software; Ciência de Dados foca em análise e modelos.<br>Se quiser, o polo te ajuda a comparar os cursos: ${poloLink}.`;
    }

    if (hasAny(message, ["dados", "ia", "inteligencia artificial", "machine learning", "python", "analise de dados"])) {
      return `Dados e IA são excelentes apostas — mas exigem constância.<br>Comece por <strong>Python, estatística e SQL</strong>, depois avance para visualização e modelos. Um projeto real vale mais do que dez certificados soltos.<br>O curso de <strong>Ciência de Dados</strong> pode ser um bom caminho. Detalhes em <a href="#cursos">Cursos</a> ou com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["portfolio", "pratica", "projeto", "experiencia", "estagio", "curriculo", "github"])) {
      return `Portfólio vence currículo genérico.<br>Escolha <strong>dois ou três projetos</strong> que resolvam problemas reais, publique no GitHub e escreva um README explicando o contexto, as decisões e o que você aprendeu.<br>Se o curso tiver práticas e projetos, aproveite para transformar cada entrega em peça de portfólio. O polo pode explicar como funciona a prática de cada curso: ${poloLink}.`;
    }

    if (hasAny(message, ["mercado", "emprego", "carreira", "futuro", "salario", "vaga", "trabalho"])) {
      return `Tecnologia continua contratando, mas o filtro ficou mais alto.<br>O que diferencia: <strong>fundamentos sólidos + prática + comunicação</strong>. Não adianta só colecionar cursos; precisa mostrar o que sabe fazer.<br>Escolha uma direção (desenvolvimento, dados ou infraestrutura), construa projetos e converse com pessoas da área. O polo pode te orientar sobre os cursos e a rotina: ${poloLink}.`;
    }

    if (hasAny(message, ["qual curso", "curso", "faculdade", "graduacao", "engenharia", "ads", "ciencia da computacao"])) {
      return `Na tecnologia, o polo tem três caminhos:<br><strong>ADS</strong> · mais direto, foco em desenvolvimento.<br><strong>Ciência de Dados</strong> · dados, estatística e modelos.<br><strong>Engenharia da Computação</strong> · hardware, software e sistemas.<br>A escolha depende do seu objetivo e do tempo disponível. Veja em <a href="#cursos">Cursos</a> e confirme a oferta com o polo: ${poloLink}.`;
    }

    if (hasAny(message, ["rotina", "conciliar", "tempo", "organizar", "estudar"])) {
      return `Constância vence intensidade.<br>Reserve blocos curtos e previsíveis na semana, estude com o material da disciplina e faça pausas. Se a rotina apertar, priorize o essencial e converse com o polo — a equipe conhece os caminhos.<br>Mais importante: escolha um curso que você aguente estudar por anos, não só pelo salário. ${poloLink}.`;
    }

    if (hasAny(message, ["quem e voce", "seu nome", "robo", "voce e uma ia", "professor"])) {
      return `Sou o <strong>Prof. Fernando</strong>, mentor digital demonstrativo deste site.<br>Ajudo a pensar em carreira, tecnologia, portfólio e escolha de curso. Não substituo professores nem o atendimento oficial do polo — para informações acadêmicas, fale com a equipe: ${poloLink}.`;
    }

    if (hasAny(message, ["obrigad", "valeu", "brigad", "agradeco"])) {
      return `Por nada! Continue curioso — é assim que se aprende de verdade.<br>Quando quiser falar com uma pessoa do polo, é só chamar: ${poloLink}.`;
    }

    if (/^(oi|ola|opa|eai|e ai|bom dia|boa tarde|boa noite|tudo bem|tudo bom)\b/.test(message) && message.length < 30) {
      return `Olá! Sou o Prof. Fernando. 👋<br>Quer falar de carreira, tecnologia, portfólio ou de qual curso pode fazer sentido para você?`;
    }

    return `Posso conversar sobre <strong>carreira, tecnologia, portfólio e escolha de curso</strong>.<br>Me conte seu momento: você está começando agora, quer migrar de área ou já estuda e quer entrar no mercado? Se preferir uma resposta oficial, o polo está aqui: ${poloLink}.`;
  }

  function buildChatReply(persona, message) {
    return persona === "fernando" ? buildFernandoReply(message) : buildLyraReply(message);
  }

  function buildChatMessage(role, html, personaKey) {
    const article = document.createElement("div");
    article.className = `msg msg--${role}`;
    const persona = chatPersonas[personaKey] || chatPersonas.lyra;
    if (role === "bot") {
      const avatar = document.createElement("img");
      avatar.className = "msg-avatar";
      avatar.src = persona.avatar;
      avatar.alt = "";
      avatar.width = 48;
      avatar.height = 48;
      article.appendChild(avatar);
    }
    const body = document.createElement("div");
    body.className = "msg-body";
    const name = document.createElement("span");
    name.className = "msg-name";
    name.textContent = role === "user" ? "Você" : persona.name;
    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    if (role === "user") bubble.textContent = html;
    else bubble.innerHTML = html;
    body.append(name, bubble);
    article.appendChild(body);
    return article;
  }

  function scrollChat() {
    if (!chatLog) return;
    window.requestAnimationFrame(() => {
      chatLog.scrollTop = chatLog.scrollHeight;
    });
  }

  function appendChatEntry(role, html, personaKey = chatState.current) {
    if (!chatState.history[personaKey]) return;
    chatState.history[personaKey].push({ role, html });
    if (personaKey === chatState.current && chatLog) {
      chatLog.appendChild(buildChatMessage(role, html, personaKey));
      scrollChat();
    }
  }

  function renderChatHistory(personaKey) {
    if (!chatLog) return;
    chatLog.innerHTML = "";
    chatState.history[personaKey].forEach((entry) => {
      chatLog.appendChild(buildChatMessage(entry.role, entry.html, personaKey));
    });
    scrollChat();
  }

  function renderSuggestions(personaKey) {
    if (!chatSuggestions) return;
    const persona = chatPersonas[personaKey];
    chatSuggestions.innerHTML = "";
    persona.suggestions.forEach((text) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion-chip";
      button.textContent = text;
      button.addEventListener("click", () => sendChatMessage(text, personaKey));
      chatSuggestions.appendChild(button);
    });
  }

  function updateTyping() {
    if (!chatTyping) return;
    const count = chatState.pending[chatState.current] || 0;
    chatTyping.hidden = count === 0;
    if (count && chatTypingLabel) {
      chatTypingLabel.textContent = `${chatPersonas[chatState.current].name} está digitando…`;
      scrollChat();
    }
  }

  function updatePersonaUI(personaKey) {
    const persona = chatPersonas[personaKey];
    if (chatPersonaAvatar) {
      chatPersonaAvatar.src = persona.avatar;
      chatPersonaAvatar.alt = persona.name;
    }
    if (chatStageAvatar) {
      chatStageAvatar.src = persona.avatar;
      chatStageAvatar.alt = `${persona.name}, mentor digital`;
    }
    if (chatPersonaName) chatPersonaName.textContent = persona.name;
    if (chatPersonaRole) chatPersonaRole.textContent = persona.role;
    if (chatPersonaStatus) chatPersonaStatus.textContent = "online agora";
    if (chatStageName) chatStageName.textContent = persona.name;
    if (chatStageStatus) chatStageStatus.textContent = "online agora";
    if (chatLog) chatLog.setAttribute("aria-label", `Conversa com ${persona.name}`);
    if (chatStage) chatStage.setAttribute("aria-label", `Avatar de ${persona.name}`);
    if (chatInput) chatInput.placeholder = personaKey === "fernando" ? "Pergunte sobre carreira e tecnologia..." : "Escreva sua pergunta...";
    personaButtons.forEach((button) => {
      const active = button.dataset.persona === personaKey;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function switchPersona(personaKey, { focus = false, delay = 420 } = {}) {
    const key = chatPersonas[personaKey] ? personaKey : "lyra";
    chatState.current = key;
    if (!chatState.history[key].length) {
      chatState.history[key].push({ role: "bot", html: chatPersonas[key].greeting });
    }
    updatePersonaUI(key);
    renderChatHistory(key);
    renderSuggestions(key);
    updateTyping();
    if (focus && chatInput) {
      window.setTimeout(() => chatInput.focus({ preventScroll: true }), isReduced() ? 60 : delay);
    }
  }

  function sendChatMessage(raw, personaKey = chatState.current) {
    const text = (raw || "").trim().slice(0, 240);
    if (!text || !chatPersonas[personaKey]) return;
    if (chatInput && personaKey === chatState.current) chatInput.value = "";
    appendChatEntry("user", text, personaKey);
    if (personaKey !== chatState.current) switchPersona(personaKey);

    const command = normalize(text).replace(/\s+/g, " ");
    if (/^(help|terminal|sudo|matrix|hack|abrir terminal|\/terminal)$/.test(command)) {
      appendChatEntry("bot", "Iniciando o <strong>terminal secreto</strong> dos mentores... 🖥️", personaKey);
      window.setTimeout(runSecretBoot, 260);
      return;
    }

    const reply = buildChatReply(personaKey, text);
    chatState.pending[personaKey] += 1;
    updateTyping();
    const delay = 620 + Math.min(900, reply.length * 2);
    window.setTimeout(() => {
      chatState.pending[personaKey] = Math.max(0, chatState.pending[personaKey] - 1);
      updateTyping();
      appendChatEntry("bot", reply, personaKey);
    }, delay);
  }

  personaButtons.forEach((button) => {
    button.addEventListener("click", () => switchPersona(button.dataset.persona || "lyra"));
  });

  if (chatForm) {
    chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      sendChatMessage(chatInput ? chatInput.value : "");
    });
  }

  $$("[data-open-chat]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.openChat === "fernando" ? "fernando" : "lyra";
      switchPersona(key, { focus: true, delay: 620 });
      const section = $("#mentores");
      if (section) section.scrollIntoView({ behavior: isReduced() ? "auto" : "smooth", block: "start" });
    });
  });

  switchPersona("lyra");

  /* ---------- matrix rain ---------- */
  function startMatrix(canvas, options = {}) {
    const context = canvas.getContext("2d");
    if (!context) return () => {};
    const config = {
      fontSize: 11,
      speed: 52,
      color: "#8ef7a7",
      fade: "rgba(2, 9, 6, 0.16)",
      highlight: "#d8ffdf",
      ...options
    };
    const alphabet = "01アイウエオカキクケコサシスセソタチツテトナニヌネノABCDEF#$%&";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops = [];
    let raf = 0;
    let last = 0;
    let running = true;
    let observer = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nextColumns = Math.max(1, Math.ceil(width / config.fontSize));
      if (nextColumns !== columns) {
        columns = nextColumns;
        drops = Array.from({ length: columns }, () => Math.random() * -30);
      }
      context.fillStyle = "rgba(2, 9, 6, 0.92)";
      context.fillRect(0, 0, width, height);
    };

    resize();
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
    }

    const draw = (now) => {
      if (!running) return;
      if (now - last >= config.speed) {
        last = now;
        context.fillStyle = config.fade;
        context.fillRect(0, 0, width, height);
        context.font = `${config.fontSize}px monospace`;
        for (let index = 0; index < columns; index += 1) {
          const char = alphabet[Math.floor(Math.random() * alphabet.length)];
          const x = index * config.fontSize;
          const y = drops[index] * config.fontSize;
          context.fillStyle = Math.random() > 0.94 ? config.highlight : config.color;
          context.fillText(char, x, y);
          if (y > height && Math.random() > 0.975) drops[index] = 0;
          drops[index] += 1;
        }
      }
      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);

    return () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      if (observer) observer.disconnect();
      context.clearRect(0, 0, width, height);
    };
  }

  /* ---------- terminal secreto ---------- */
  const terminalLines = [
    "$ unifecaf --secret",
    "",
    "  UniFECAF · Sorriso/MT",
    "  seu_sonho == nossa_meta",
    "",
    "[ok] carregando mentores digitais...",
    "[ok] cursos: tecnologia · saúde · educação · gestão · criatividade",
    "[ok] modalidades: EAD e semipresencial",
    "[ok] polo: Rua Mato Grosso, 2253 — Centro",
    "[ok] whatsapp: (66) 99660-0355",
    "",
    "> sonho.detectado: true",
    "> proximo_passo = \"falar com o polo\"",
    "> canal_seguro: https://wa.me/5566996600355",
    "",
    "Obrigado por visitar. Seu sonho, nossa meta. 💚"
  ];

  let terminalToken = 0;
  let terminalTimer = 0;
  let stopTerminalMatrix = null;
  let laptopTimerA = 0;
  let laptopTimerB = 0;
  let stopLaptopMatrix = null;

  function typeTerminal(lines, token) {
    if (!terminalOutput) return;
    terminalOutput.textContent = "";
    let lineIndex = 0;
    let charIndex = 0;
    const total = lines.reduce((sum, line) => sum + line.length + 1, 0);
    let typed = 0;

    const step = () => {
      if (token !== terminalToken) return;
      if (lineIndex >= lines.length) {
        if (terminalProgress) {
          const bar = terminalProgress.querySelector("span");
          if (bar) bar.style.width = "100%";
          window.setTimeout(() => {
            if (token === terminalToken && terminalProgress) terminalProgress.hidden = true;
          }, 600);
        }
        return;
      }
      let added = 0;
      while (added < 3 && lineIndex < lines.length) {
        const line = lines[lineIndex];
        if (charIndex < line.length) {
          terminalOutput.textContent += line[charIndex];
          charIndex += 1;
          typed += 1;
          added += 1;
        } else {
          terminalOutput.textContent += "\n";
          lineIndex += 1;
          charIndex = 0;
          typed += 1;
          added += 1;
          break;
        }
      }
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
      if (terminalProgress) {
        const bar = terminalProgress.querySelector("span");
        if (bar) bar.style.width = `${Math.min(100, (typed / total) * 100)}%`;
      }
      terminalTimer = window.setTimeout(step, charIndex === 0 ? 52 : 6);
    };

    step();
  }

  function openTerminalSecret() {
    if (!terminal) return;
    terminalToken += 1;
    if (terminalTimer) window.clearTimeout(terminalTimer);
    if (stopTerminalMatrix) {
      stopTerminalMatrix();
      stopTerminalMatrix = null;
    }
    terminal.hidden = false;
    if (terminalTitle) terminalTitle.textContent = "aluno@unifecaf:~$";
    if (terminalProgress) {
      terminalProgress.hidden = false;
      const bar = terminalProgress.querySelector("span");
      if (bar) bar.style.width = "0%";
    }
    if (isReduced()) {
      if (terminalOutput) terminalOutput.textContent = terminalLines.join("\n");
      if (terminalCanvas) terminalCanvas.hidden = true;
      if (terminalProgress) terminalProgress.hidden = true;
      if (terminalClose) terminalClose.focus({ preventScroll: true });
      return;
    }
    if (terminalOutput) terminalOutput.textContent = "";
    if (terminalCanvas) {
      terminalCanvas.hidden = false;
      stopTerminalMatrix = startMatrix(terminalCanvas, { fontSize: 10, speed: 48 });
    }
    typeTerminal(terminalLines, terminalToken);
    if (terminalClose) terminalClose.focus({ preventScroll: true });
  }

  function hideLaptopBoot() {
    if (laptopTimerA) window.clearTimeout(laptopTimerA);
    if (laptopTimerB) window.clearTimeout(laptopTimerB);
    laptopTimerA = 0;
    laptopTimerB = 0;
    if (stopLaptopMatrix) {
      stopLaptopMatrix();
      stopLaptopMatrix = null;
    }
    if (chatLaptop) chatLaptop.hidden = true;
    if (chatStage) chatStage.classList.remove("laptop-open");
    if (chatLaptopRain) {
      chatLaptopRain.hidden = true;
      chatLaptopRain.innerHTML = "";
    }
  }

  function closeTerminalSecret() {
    terminalToken += 1;
    if (terminalTimer) window.clearTimeout(terminalTimer);
    if (stopTerminalMatrix) {
      stopTerminalMatrix();
      stopTerminalMatrix = null;
    }
    if (terminalCanvas) terminalCanvas.hidden = true;
    if (terminal) terminal.hidden = true;
    hideLaptopBoot();
  }

  function runSecretBoot() {
    if (!terminal || !terminal.hidden) return;
    if (!chatLaptop || !chatStage || isReduced()) {
      openTerminalSecret();
      return;
    }
    hideLaptopBoot();
    chatLaptop.hidden = false;
    chatStage.classList.add("laptop-open");
    if (chatLaptopLabel) chatLaptopLabel.textContent = "boot --secret";
    if (chatLaptopOutput) {
      chatLaptopOutput.textContent = "$ lyra --secret\n> abrindo canal seguro...\n> conectando ao polo...\n";
    }
    if (chatLaptopRain) {
      chatLaptopRain.hidden = false;
      chatLaptopRain.innerHTML = "";
      const canvas = document.createElement("canvas");
      chatLaptopRain.appendChild(canvas);
      stopLaptopMatrix = startMatrix(canvas, { fontSize: 9, speed: 42, color: "#7df0a0" });
    }
    laptopTimerA = window.setTimeout(() => {
      if (chatLaptopOutput) chatLaptopOutput.textContent += "> ok\n";
    }, 480);
    laptopTimerB = window.setTimeout(() => {
      hideLaptopBoot();
      openTerminalSecret();
    }, 900);
  }

  if (terminalClose) terminalClose.addEventListener("click", closeTerminalSecret);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && terminal && !terminal.hidden) closeTerminalSecret();
  });

  /* ---------- formulário de interesse ---------- */
  const signupForm = $("#form-matricula");
  const signupSuccess = $("#form-success");
  const signupSuccessTitle = $("#success-title");
  const signupSuccessText = $("#success-text");
  const signupSuccessLink = $("#success-link");
  const signupAgain = $("#form-again");
  const formFields = {
    nome: $("#nome"),
    whatsapp: $("#whatsapp"),
    curso: $("#curso"),
    modalidade: $("#modalidade"),
    consent: $("#consent")
  };
  const formMessage = $("#mensagem");

  function formatPhone(value) {
    const digits = (value || "").replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits ? `(${digits}` : "";
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function setFormError(input, message) {
    if (!input) return;
    const error = document.getElementById(`erro-${input.id}`);
    if (error) error.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    const field = input.closest(".field");
    if (field) field.classList.toggle("has-error", Boolean(message));
  }

  function clearFormErrors() {
    Object.values(formFields).forEach((input) => setFormError(input, ""));
  }

  function validateForm() {
    clearFormErrors();
    const first = [];
    const name = formFields.nome ? formFields.nome.value.trim() : "";
    const phoneDigits = formFields.whatsapp ? formFields.whatsapp.value.replace(/\D/g, "") : "";

    if (name.length < 2) {
      setFormError(formFields.nome, "Digite seu nome.");
      first.push(formFields.nome);
    }
    if (!phoneDigits) {
      setFormError(formFields.whatsapp, "Informe seu WhatsApp.");
      first.push(formFields.whatsapp);
    } else if (!/^[1-9]{2}9?\d{8}$/.test(phoneDigits)) {
      setFormError(formFields.whatsapp, "Digite um número válido com DDD.");
      first.push(formFields.whatsapp);
    }
    if (formFields.curso && !formFields.curso.value) {
      setFormError(formFields.curso, "Escolha um curso de interesse.");
      first.push(formFields.curso);
    }
    if (formFields.modalidade && !formFields.modalidade.value) {
      setFormError(formFields.modalidade, "Escolha a modalidade.");
      first.push(formFields.modalidade);
    }
    if (formFields.consent && !formFields.consent.checked) {
      setFormError(formFields.consent, "Confirme o contato pelo WhatsApp.");
      first.push(formFields.consent);
    }

    const target = first.find(Boolean);
    if (target) {
      target.focus({ preventScroll: false });
      return false;
    }
    return true;
  }

  if (formFields.whatsapp) {
    formFields.whatsapp.addEventListener("input", () => {
      formFields.whatsapp.value = formatPhone(formFields.whatsapp.value);
      if (formFields.whatsapp.getAttribute("aria-invalid") === "true") setFormError(formFields.whatsapp, "");
    });
  }

  Object.values(formFields).forEach((input) => {
    if (!input) return;
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") setFormError(input, "");
    });
    input.addEventListener("change", () => {
      if (input.getAttribute("aria-invalid") === "true") setFormError(input, "");
    });
  });

  if (signupForm) {
    signupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateForm()) {
        showToast("Confira os campos destacados. 🙂");
        return;
      }

      const name = formFields.nome.value.trim();
      const phone = formatPhone(formFields.whatsapp.value);
      const course = formFields.curso.value;
      const modality = formFields.modalidade.value;
      const note = formMessage ? formMessage.value.trim() : "";
      const lines = [
        "Olá! Vim pelo site da UniFECAF Sorriso e quero falar sobre minha matrícula.",
        "",
        `*Nome:* ${name}`,
        `*WhatsApp:* ${phone}`,
        `*Curso:* ${course}`,
        `*Modalidade:* ${modality}`
      ];
      if (note) lines.push(`*Mensagem:* ${note}`);
      lines.push("", "Pode me ajudar com os próximos passos?");
      const url = `https://wa.me/5566996600355?text=${encodeURIComponent(lines.join("\n"))}`;

      let popup = null;
      try {
        popup = window.open(url, "_blank");
        if (popup) popup.opener = null;
      } catch (error) {
        popup = null;
      }

      if (signupSuccessLink) signupSuccessLink.href = url;
      if (signupSuccessText) {
        signupSuccessText.textContent = popup
          ? "Abrimos o WhatsApp do polo com a sua mensagem. Continue a conversa por lá."
          : "Seu navegador bloqueou a abertura automática. Use o botão abaixo para continuar no WhatsApp do polo.";
      }
      if (signupForm) signupForm.hidden = true;
      if (signupSuccess) signupSuccess.hidden = false;
      if (signupSuccessTitle) signupSuccessTitle.focus({ preventScroll: true });
      showToast(popup ? "Abrindo o WhatsApp do polo..." : "Use o botão para continuar no WhatsApp.");
    });
  }

  if (signupAgain) {
    signupAgain.addEventListener("click", () => {
      if (signupForm) {
        signupForm.reset();
        signupForm.hidden = false;
      }
      clearFormErrors();
      if (signupSuccess) signupSuccess.hidden = true;
      window.setTimeout(() => {
        if (formFields.nome) formFields.nome.focus({ preventScroll: true });
      }, 40);
    });
  }
})();
