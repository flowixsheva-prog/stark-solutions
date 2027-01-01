(function () {
  "use strict";

  var STORAGE_KEY = "stark_solutions_briefing_v1";

  /* ----- toast helper ----- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ----- navegação mobile e seção ativa ----- */
  var navToggle = document.getElementById("nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  if (navToggle && mobileMenu) {
    function setMenuOpen(open) {
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.hidden = !open;
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
    }
    navToggle.addEventListener("click", function () {
      setMenuOpen(mobileMenu.hidden);
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mobileMenu.hidden) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
  var trackedSections = ["servicos", "processo", "marca", "briefing"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var hash = "#" + entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === hash);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    trackedSections.forEach(function (sec) { sectionObserver.observe(sec); });
  }

  /* ----- vídeo de abertura ----- */
  var video = document.getElementById("abertura");
  var btnSom = document.getElementById("btn-som");
  var btnReplay = document.getElementById("btn-replay");
  var btnPlay = document.getElementById("btn-play");
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ICON_MUTED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  var ICON_SOUND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

  function safePlay(v) {
    if (!v) return;
    var p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () { /* autoplay pode ser bloqueado pelo navegador até interação */ });
    }
  }

  function syncSoundButton() {
    if (!video || !btnSom) return;
    var soundOn = !video.muted;
    btnSom.setAttribute("aria-pressed", String(soundOn));
    btnSom.innerHTML = (soundOn ? ICON_SOUND : ICON_MUTED) + "<span>" + (soundOn ? "Mudo" : "Som") + "</span>";
  }

  function syncPlayButton() {
    if (!video || !btnPlay) return;
    var playing = !video.paused && !video.ended;
    btnPlay.setAttribute("aria-pressed", String(!playing));
    btnPlay.innerHTML = (playing ? ICON_PAUSE : ICON_PLAY) + "<span>" + (playing ? "Pausar" : "Reproduzir") + "</span>";
  }

  if (video) {
    if (reduzMovimento) {
      video.removeAttribute("autoplay");
      video.removeAttribute("loop");
      video.pause();
    }
    video.addEventListener("play", syncPlayButton);
    video.addEventListener("pause", syncPlayButton);
    video.addEventListener("ended", syncPlayButton);
    video.addEventListener("volumechange", syncSoundButton);
    syncSoundButton();
    syncPlayButton();

    if (btnSom) {
      btnSom.addEventListener("click", function () {
        video.muted = !video.muted;
        syncSoundButton();
        if (!video.muted && video.paused) safePlay(video);
      });
    }
    if (btnPlay) {
      btnPlay.addEventListener("click", function () {
        if (video.paused || video.ended) {
          safePlay(video);
        } else {
          video.pause();
        }
      });
    }
    if (btnReplay) {
      btnReplay.addEventListener("click", function () {
        video.currentTime = 0;
        safePlay(video);
      });
    }
  }

  /* ----- lightbox da seção A Marca ----- */
  var lightbox = document.getElementById("brand-lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lastFocusedEl = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg) return;
    lastFocusedEl = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-lightbox-src]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openLightbox(
        trigger.getAttribute("data-lightbox-src"),
        trigger.getAttribute("data-lightbox-alt"),
        trigger.getAttribute("data-lightbox-caption")
      );
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  /* ----- briefing ----- */
  var RECURSOS = {
    app: [
      "Login de usuários",
      "Notificações push",
      "Pagamentos e Pix",
      "GPS e rotas",
      "Chat / WhatsApp",
      "Painel administrativo",
      "Publicação nas lojas"
    ],
    site: [
      "Página institucional",
      "Landing page",
      "Loja virtual",
      "Blog",
      "Formulário de contato",
      "SEO",
      "Área do cliente"
    ],
    erp: [
      "Financeiro",
      "Estoque",
      "Vendas e pedidos",
      "Relatórios",
      "Controle de usuários",
      "Integrações",
      "Acesso pelo celular"
    ]
  };
  var NOMES = { app: "Aplicativo", site: "Site", erp: "Sistema ERP" };

  function criarEstadoInicial() {
    return {
      tipo: "app",
      recursosPorTipo: { app: {}, site: {}, erp: {} },
      prazo: "1 a 3 meses",
      nome: "",
      ideia: ""
    };
  }

  function carregarEstado() {
    var base = criarEstadoInicial();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      if (saved && NOMES[saved.tipo]) base.tipo = saved.tipo;
      if (saved && typeof saved.prazo === "string" && saved.prazo) base.prazo = saved.prazo;
      if (saved && typeof saved.nome === "string") base.nome = saved.nome;
      if (saved && typeof saved.ideia === "string") base.ideia = saved.ideia;
      if (saved && saved.recursosPorTipo && typeof saved.recursosPorTipo === "object") {
        ["app", "site", "erp"].forEach(function (t) {
          if (saved.recursosPorTipo[t] && typeof saved.recursosPorTipo[t] === "object") {
            base.recursosPorTipo[t] = saved.recursosPorTipo[t];
          }
        });
      }
    } catch (err) {
      /* storage indisponível */
    }
    return base;
  }

  var estado = carregarEstado();

  function salvarEstado() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tipo: estado.tipo,
        recursosPorTipo: estado.recursosPorTipo,
        prazo: estado.prazo,
        nome: campoNome ? campoNome.value : "",
        ideia: campoIdeia ? campoIdeia.value : ""
      }));
    } catch (err) {
      /* storage indisponível */
    }
  }

  var tipoRow = document.getElementById("tipo-row");
  var recursosRow = document.getElementById("recursos-row");
  var prazoRow = document.getElementById("prazo-row");
  var campoNome = document.getElementById("campo-nome");
  var campoIdeia = document.getElementById("campo-ideia");
  var briefText = document.getElementById("brief-text");
  var sendProgress = document.getElementById("send-progress");
  var btnReset = document.getElementById("btn-reset-briefing");
  var gmailLinks = [
    document.getElementById("btn-gmail"),
    document.getElementById("btn-gmail-b")
  ].filter(Boolean);

  var canais = [
    { chave: "wa1", els: [document.getElementById("btn-wa-1"), document.getElementById("btn-wa-1b")].filter(Boolean) },
    { chave: "wa2", els: [document.getElementById("btn-wa-2"), document.getElementById("btn-wa-2b")].filter(Boolean) },
    { chave: "email", els: [document.getElementById("btn-email"), document.getElementById("btn-email-b")].filter(Boolean) }
  ];
  var abertos = {};

  function atualizarProgresso(textoAtual) {
    var feitos = 0;
    canais.forEach(function (canal) {
      var feito = abertos[canal.chave] === textoAtual;
      canal.els.forEach(function (el) { el.classList.toggle("is-done", feito); });
      if (feito) feitos++;
    });
    if (!sendProgress) return;
    if (feitos === canais.length) {
      sendProgress.textContent = "✓ Os 3 canais foram abertos — confirme o envio em cada aplicativo.";
      sendProgress.classList.add("all-done");
    } else {
      sendProgress.textContent = feitos + " de 3 canais abertos";
      sendProgress.classList.remove("all-done");
    }
  }

  canais.forEach(function (canal) {
    canal.els.forEach(function (el) {
      el.addEventListener("click", function () {
        abertos[canal.chave] = briefText.textContent;
        atualizarProgresso(briefText.textContent);
      });
    });
  });

  gmailLinks.forEach(function (el) {
    el.addEventListener("click", function () {
      abertos.email = briefText.textContent;
      atualizarProgresso(briefText.textContent);
    });
  });

  function syncTipoButtons() {
    if (!tipoRow) return;
    tipoRow.querySelectorAll("[data-tipo]").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-tipo") === estado.tipo));
    });
  }

  function syncPrazoButtons() {
    if (!prazoRow) return;
    prazoRow.querySelectorAll("[data-prazo]").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-prazo") === estado.prazo));
    });
  }

  function renderRecursos() {
    if (!recursosRow) return;
    recursosRow.innerHTML = "";
    var mapa = estado.recursosPorTipo[estado.tipo] || {};
    RECURSOS[estado.tipo].forEach(function (nome) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = nome;
      b.setAttribute("aria-pressed", String(!!mapa[nome]));
      b.addEventListener("click", function () {
        mapa[nome] = !mapa[nome];
        estado.recursosPorTipo[estado.tipo] = mapa;
        b.setAttribute("aria-pressed", String(!!mapa[nome]));
        atualizar();
      });
      recursosRow.appendChild(b);
    });
  }

  function atualizar() {
    var mapa = estado.recursosPorTipo[estado.tipo] || {};
    var escolhidos = RECURSOS[estado.tipo].filter(function (n) { return !!mapa[n]; });
    var linhas = [
      "Olá, Stark Solutions! Quero um orçamento.",
      "",
      "Projeto: " + NOMES[estado.tipo],
      "Recursos: " + (escolhidos.length ? escolhidos.join(", ") : "a definir com vocês"),
      "Prazo ideal: " + estado.prazo
    ];
    var nome = campoNome ? campoNome.value.trim() : "";
    var ideia = campoIdeia ? campoIdeia.value.trim() : "";
    if (nome) linhas.push("Nome/empresa: " + nome);
    if (ideia) {
      linhas.push("");
      linhas.push("Minha ideia: " + ideia);
    }
    var texto = linhas.join("\n");
    if (briefText) briefText.textContent = texto;

    var codificado = encodeURIComponent(texto);
    var assunto = "Novo projeto — " + NOMES[estado.tipo] + " | Stark Solutions";
    if (nome) assunto += " (" + nome + ")";
    var assuntoCod = encodeURIComponent(assunto);

    var hrefs = [
      "https://api.whatsapp.com/send?phone=5562999379260&text=" + codificado,
      "https://api.whatsapp.com/send?phone=5562998772449&text=" + codificado,
      "mailto:flowixsheva@gmail.com?subject=" + assuntoCod + "&body=" + codificado
    ];
    canais.forEach(function (canal, i) {
      canal.els.forEach(function (el) { el.href = hrefs[i]; });
    });

    var gmailHref = "https://mail.google.com/mail/?view=cm&fs=1&to=flowixsheva@gmail.com&su=" + assuntoCod + "&body=" + codificado;
    gmailLinks.forEach(function (el) { el.href = gmailHref; });

    atualizarProgresso(texto);
    salvarEstado();
  }

  if (tipoRow) {
    tipoRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tipo]");
      if (!btn) return;
      estado.tipo = btn.getAttribute("data-tipo");
      syncTipoButtons();
      renderRecursos();
      atualizar();
    });
  }

  if (prazoRow) {
    prazoRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-prazo]");
      if (!btn) return;
      estado.prazo = btn.getAttribute("data-prazo");
      syncPrazoButtons();
      atualizar();
    });
  }

  if (campoNome) campoNome.addEventListener("input", atualizar);
  if (campoIdeia) campoIdeia.addEventListener("input", atualizar);

  if (btnReset) {
    btnReset.addEventListener("click", function () {
      estado = criarEstadoInicial();
      abertos = {};
      if (campoNome) campoNome.value = "";
      if (campoIdeia) campoIdeia.value = "";
      syncTipoButtons();
      syncPrazoButtons();
      renderRecursos();
      atualizar();
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (err) {}
      showToast("Briefing limpo. Pronto para começar de novo.");
    });
  }

  /* ----- atalhos interativos da seção Serviços -> Briefing ----- */
  document.querySelectorAll("[data-select-tipo]").forEach(function (el) {
    el.addEventListener("click", function () {
      var tipo = el.getAttribute("data-select-tipo");
      var recurso = el.getAttribute("data-select-recurso");
      if (tipo && NOMES[tipo]) {
        estado.tipo = tipo;
        if (recurso && RECURSOS[tipo].indexOf(recurso) !== -1) {
          estado.recursosPorTipo[tipo][recurso] = true;
        }
        syncTipoButtons();
        renderRecursos();
        atualizar();
      }
      var target = document.getElementById("briefing");
      if (target) {
        target.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth" });
      }
      showToast(
        recurso
          ? NOMES[tipo] + " + \"" + recurso + "\" adicionado ao briefing."
          : NOMES[tipo] + " selecionado no briefing."
      );
    });
  });

  /* ----- alternativas de envio e cópia (sem bug de duplo clique) ----- */
  function copiarTexto(texto, btn, rotuloOk) {
    var label = btn.querySelector("span") || btn;
    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = label.textContent;
    }
    var original = btn.dataset.originalLabel;

    function sucesso() {
      label.textContent = rotuloOk;
      btn.classList.add("copied");
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(function () {
        label.textContent = original;
        btn.classList.remove("copied");
      }, 2400);
      showToast(rotuloOk);
    }

    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = texto;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        if (ok) sucesso();
      } catch (err) {
        showToast("Selecione e copie o texto manualmente.");
      }
      document.body.removeChild(ta);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(sucesso, fallback);
    } else {
      fallback();
    }
  }

  document.querySelectorAll("[data-copy-briefing]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copiarTexto(briefText.textContent, btn, "Mensagem copiada! Cole no WhatsApp");
    });
  });

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copiarTexto(btn.getAttribute("data-copy"), btn, "Copiado!");
    });
  });

  if (navigator.share) {
    document.querySelectorAll(".js-share").forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener("click", function () {
        navigator.share({
          title: "Novo projeto — Stark Solutions",
          text: briefText.textContent
        }).catch(function () { /* compartilhamento cancelado */ });
      });
    });
  }

  /* ----- inicialização ----- */
  if (campoNome && estado.nome) campoNome.value = estado.nome;
  if (campoIdeia && estado.ideia) campoIdeia.value = estado.ideia;
  syncTipoButtons();
  syncPrazoButtons();
  renderRecursos();
  atualizar();

  var anoEl = document.getElementById("ano");
  if (anoEl) anoEl.textContent = String(new Date().getFullYear());
})();
