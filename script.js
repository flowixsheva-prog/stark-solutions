(function () {
  "use strict";

  var STORAGE_KEY = "stark_solutions_briefing_v2";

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
      p.catch(function () {});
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

  /* ----- catálogo do montador de orçamento inteligente ----- */
  var NOMES = {
    app: "Aplicativo (Android e iOS)",
    site: "Site Profissional",
    erp: "Sistema ERP Sob Medida",
    combo: "Combo Completo (App + Site + Sistema)"
  };

  var NOMES_CURTOS = {
    app: "Aplicativo",
    site: "Site",
    erp: "Sistema ERP",
    combo: "Combo completo"
  };

  var RECURSOS = {
    app: [
      "Android e iOS",
      "Login de usuários",
      "Catálogo / Pedidos",
      "Agendamentos / Reservas",
      "Pagamentos e Pix",
      "Notificações push",
      "GPS / Rastreamento",
      "Chat / WhatsApp",
      "Funcionamento offline",
      "Painel administrativo",
      "Relatórios e métricas",
      "Integração com ERP / API",
      "Publicação nas lojas"
    ],
    site: [
      "Site institucional",
      "Landing page de vendas",
      "Loja virtual / Catálogo",
      "Blog / Artigos",
      "Botão WhatsApp / Formulário",
      "Área do cliente",
      "Pagamentos (Pix e cartão)",
      "Cálculo de frete",
      "Agendamento online",
      "Painel para editar conteúdo",
      "SEO (aparecer no Google)",
      "Analytics e Pixel (Meta/Google)",
      "Multi-idiomas",
      "Alta velocidade e responsivo"
    ],
    erp: [
      "Financeiro (contas e fluxo)",
      "Controle de estoque",
      "Vendas e pedidos",
      "Cadastro de clientes (CRM)",
      "Compras e fornecedores",
      "Ordens de serviço",
      "Emissão de notas (NF-e / NFS-e)",
      "Relatórios e dashboards",
      "Controle de usuários e permissões",
      "Múltiplas filiais / unidades",
      "Integrações (WhatsApp / Bancos / APIs)",
      "Acesso pelo celular"
    ],
    combo: [
      "Site institucional / vitrine",
      "Aplicativo Android e iOS",
      "Painel / ERP unificado",
      "Pagamentos e Pix",
      "Login único de clientes",
      "Notificações push e WhatsApp",
      "Relatórios centralizados",
      "Integrações (WhatsApp / APIs)",
      "Migração de dados atuais"
    ]
  };

  var ESSENCIAIS = {
    app: ["Android e iOS", "Login de usuários", "Notificações push", "Painel administrativo", "Publicação nas lojas"],
    site: ["Site institucional", "Botão WhatsApp / Formulário", "SEO (aparecer no Google)", "Painel para editar conteúdo", "Alta velocidade e responsivo"],
    erp: ["Financeiro (contas e fluxo)", "Controle de estoque", "Vendas e pedidos", "Relatórios e dashboards", "Controle de usuários e permissões"],
    combo: ["Site institucional / vitrine", "Aplicativo Android e iOS", "Painel / ERP unificado", "Login único de clientes", "Relatórios centralizados"]
  };

  var INTEGRACOES_OPCOES = [
    "WhatsApp Business",
    "Pix / Cartão",
    "NF-e / Fiscal",
    "Google Maps / GPS",
    "Planilhas / Sistema atual",
    "Instagram / Meta Ads",
    "Nenhuma por enquanto"
  ];

  var PRESETS = {
    app: [
      {
        id: "app-delivery",
        titulo: "🚀 Pedidos / Delivery",
        desc: "Cardápio, Pix, push e painel",
        publico: "Clientes finais (B2C)",
        recursos: ["Android e iOS", "Login de usuários", "Catálogo / Pedidos", "Pagamentos e Pix", "Notificações push", "GPS / Rastreamento", "Painel administrativo", "Publicação nas lojas"],
        integracoes: ["WhatsApp Business", "Pix / Cartão", "Google Maps / GPS"],
        ideia: "App para clientes fazerem pedidos, pagarem via Pix e acompanharem o status em tempo real."
      },
      {
        id: "app-agenda",
        titulo: "📅 Agendamento / Serviços",
        desc: "Horários, lembretes e pagamento",
        publico: "Clientes finais (B2C)",
        recursos: ["Android e iOS", "Login de usuários", "Agendamentos / Reservas", "Pagamentos e Pix", "Notificações push", "Chat / WhatsApp", "Painel administrativo", "Publicação nas lojas"],
        integracoes: ["WhatsApp Business", "Pix / Cartão"],
        ideia: "App para agendamento de horários com lembretes automáticos e controle de agenda no painel."
      },
      {
        id: "app-equipe",
        titulo: "👥 App para Equipe",
        desc: "Operação em campo e relatórios",
        publico: "Equipe interna",
        recursos: ["Android e iOS", "Login de usuários", "Funcionamento offline", "GPS / Rastreamento", "Relatórios e métricas", "Integração com ERP / API", "Painel administrativo"],
        integracoes: ["Google Maps / GPS", "Planilhas / Sistema atual"],
        ideia: "App interno para a equipe registrar atividades em campo e sincronizar dados com a gestão."
      }
    ],
    site: [
      {
        id: "site-institucional",
        titulo: "🏢 Institucional",
        desc: "Presença forte e Google (SEO)",
        publico: "Clientes finais (B2C)",
        recursos: ["Site institucional", "Botão WhatsApp / Formulário", "SEO (aparecer no Google)", "Painel para editar conteúdo", "Analytics e Pixel (Meta/Google)", "Alta velocidade e responsivo"],
        integracoes: ["WhatsApp Business", "Instagram / Meta Ads"],
        ideia: "Site profissional para apresentar a empresa, serviços e captar novos clientes pelo WhatsApp."
      },
      {
        id: "site-lp",
        titulo: "🎯 Landing Page",
        desc: "Foco em anúncios e vendas",
        publico: "Clientes finais (B2C)",
        recursos: ["Landing page de vendas", "Botão WhatsApp / Formulário", "SEO (aparecer no Google)", "Analytics e Pixel (Meta/Google)", "Alta velocidade e responsivo"],
        integracoes: ["WhatsApp Business", "Instagram / Meta Ads"],
        ideia: "Página de alta conversão preparada para campanhas no Google e Instagram com captação direta."
      },
      {
        id: "site-loja",
        titulo: "🛒 Loja Virtual",
        desc: "Vendas online com Pix e frete",
        publico: "Clientes finais (B2C)",
        recursos: ["Loja virtual / Catálogo", "Pagamentos (Pix e cartão)", "Cálculo de frete", "Área do cliente", "Painel para editar conteúdo", "SEO (aparecer no Google)", "Alta velocidade e responsivo"],
        integracoes: ["WhatsApp Business", "Pix / Cartão", "Instagram / Meta Ads"],
        ideia: "Loja virtual completa para vender online com checkout via Pix/cartão e gestão fácil de produtos."
      }
    ],
    erp: [
      {
        id: "erp-comercial",
        titulo: "📊 Financeiro & Vendas",
        desc: "Fluxo de caixa, pedidos e CRM",
        publico: "Equipe interna",
        recursos: ["Financeiro (contas e fluxo)", "Vendas e pedidos", "Cadastro de clientes (CRM)", "Relatórios e dashboards", "Controle de usuários e permissões", "Acesso pelo celular"],
        integracoes: ["WhatsApp Business", "Planilhas / Sistema atual"],
        ideia: "Sistema sob medida para centralizar vendas, clientes e controle financeiro sem planilhas soltas."
      },
      {
        id: "erp-operacao",
        titulo: "📦 Estoque & Operação",
        desc: "Estoque, compras e notas fiscais",
        publico: "Equipe interna",
        recursos: ["Controle de estoque", "Compras e fornecedores", "Vendas e pedidos", "Emissão de notas (NF-e / NFS-e)", "Relatórios e dashboards", "Controle de usuários e permissões"],
        integracoes: ["NF-e / Fiscal", "Planilhas / Sistema atual"],
        ideia: "ERP para controlar entradas/saídas de estoque, compras, vendas e emissão fiscal em um só lugar."
      },
      {
        id: "erp-completo",
        titulo: "🏢 Gestão Completa",
        desc: "Operação total + multiusuário",
        publico: "Clientes e equipe interna",
        recursos: ["Financeiro (contas e fluxo)", "Controle de estoque", "Vendas e pedidos", "Cadastro de clientes (CRM)", "Ordens de serviço", "Relatórios e dashboards", "Controle de usuários e permissões", "Integrações (WhatsApp / Bancos / APIs)", "Acesso pelo celular"],
        integracoes: ["WhatsApp Business", "Pix / Cartão", "NF-e / Fiscal", "Planilhas / Sistema atual"],
        ideia: "Sistema ERP completo integrando operação, financeiro, estoque, atendimento e relatórios gerenciais."
      }
    ],
    combo: [
      {
        id: "combo-ecossistema",
        titulo: "⚡ Ecossistema Completo",
        desc: "Site + App + Painel ERP integrados",
        publico: "Clientes e equipe interna",
        recursos: ["Site institucional / vitrine", "Aplicativo Android e iOS", "Painel / ERP unificado", "Pagamentos e Pix", "Login único de clientes", "Notificações push e WhatsApp", "Relatórios centralizados", "Integrações (WhatsApp / APIs)"],
        integracoes: ["WhatsApp Business", "Pix / Cartão"],
        ideia: "Solução completa conectando site, aplicativo e painel de gestão na mesma base de dados."
      },
      {
        id: "combo-vendas",
        titulo: "🛍️ Vitrine + App + Gestão",
        desc: "Vendas multicanal centralizadas",
        publico: "Clientes finais (B2C)",
        recursos: ["Site institucional / vitrine", "Aplicativo Android e iOS", "Painel / ERP unificado", "Pagamentos e Pix", "Relatórios centralizados", "Migração de dados atuais"],
        integracoes: ["WhatsApp Business", "Pix / Cartão", "Instagram / Meta Ads"],
        ideia: "Site e aplicativo integrados ao sistema interno para vender em múltiplos canais com controle unificado."
      }
    ]
  };

  function criarEstadoInicial() {
    return {
      tipo: "app",
      presetAtivo: "",
      recursosPorTipo: { app: {}, site: {}, erp: {}, combo: {} },
      estagio: "Começando do zero",
      publico: "Clientes finais (B2C)",
      identidade: "Já tenho logo e identidade visual",
      integracoes: {},
      prazo: "1 a 3 meses",
      orcamento: "Quero orientação da equipe",
      nome: "",
      segmento: "",
      telefone: "",
      referencia: "",
      ideia: "",
      ideiaAutoPreenchida: false
    };
  }

  function carregarEstado() {
    var base = criarEstadoInicial();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return base;
      if (NOMES[saved.tipo]) base.tipo = saved.tipo;
      if (typeof saved.presetAtivo === "string") base.presetAtivo = saved.presetAtivo;
      if (typeof saved.estagio === "string" && saved.estagio) base.estagio = saved.estagio;
      if (typeof saved.publico === "string" && saved.publico) base.publico = saved.publico;
      if (typeof saved.identidade === "string" && saved.identidade) base.identidade = saved.identidade;
      if (typeof saved.prazo === "string" && saved.prazo) base.prazo = saved.prazo;
      if (typeof saved.orcamento === "string" && saved.orcamento) base.orcamento = saved.orcamento;
      if (typeof saved.nome === "string") base.nome = saved.nome;
      if (typeof saved.segmento === "string") base.segmento = saved.segmento;
      if (typeof saved.telefone === "string") base.telefone = saved.telefone;
      if (typeof saved.referencia === "string") base.referencia = saved.referencia;
      if (typeof saved.ideia === "string") base.ideia = saved.ideia;
      if (typeof saved.ideiaAutoPreenchida === "boolean") base.ideiaAutoPreenchida = saved.ideiaAutoPreenchida;
      if (saved.integracoes && typeof saved.integracoes === "object") {
        base.integracoes = saved.integracoes;
      }
      if (saved.recursosPorTipo && typeof saved.recursosPorTipo === "object") {
        ["app", "site", "erp", "combo"].forEach(function (t) {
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
  var textoWhatsAppAtual = "";
  var textoEmailAtual = "";

  /* ----- referências do DOM ----- */
  var tipoRow = document.getElementById("tipo-row");
  var presetsRow = document.getElementById("presets-row");
  var recursosRow = document.getElementById("recursos-row");
  var estagioRow = document.getElementById("estagio-row");
  var publicoRow = document.getElementById("publico-row");
  var identidadeRow = document.getElementById("identidade-row");
  var integracoesRow = document.getElementById("integracoes-row");
  var prazoRow = document.getElementById("prazo-row");
  var orcamentoRow = document.getElementById("orcamento-row");

  var campoNome = document.getElementById("campo-nome");
  var campoSegmento = document.getElementById("campo-segmento");
  var campoTelefone = document.getElementById("campo-telefone");
  var campoReferencia = document.getElementById("campo-referencia");
  var campoIdeia = document.getElementById("campo-ideia");

  var briefText = document.getElementById("brief-text");
  var briefScopeSummary = document.getElementById("brief-scope-summary");
  var briefMeterLabel = document.getElementById("brief-meter-label");
  var briefMeterPct = document.getElementById("brief-meter-pct");
  var briefMeterBar = document.getElementById("brief-meter-bar");
  var sendProgress = document.getElementById("send-progress");

  var btnReset = document.getElementById("btn-reset-briefing");
  var btnSelectEssentials = document.getElementById("btn-select-essentials");
  var btnClearRecursos = document.getElementById("btn-clear-recursos");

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

  function salvarEstado() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tipo: estado.tipo,
        presetAtivo: estado.presetAtivo,
        recursosPorTipo: estado.recursosPorTipo,
        estagio: estado.estagio,
        publico: estado.publico,
        identidade: estado.identidade,
        integracoes: estado.integracoes,
        prazo: estado.prazo,
        orcamento: estado.orcamento,
        nome: campoNome ? campoNome.value : "",
        segmento: campoSegmento ? campoSegmento.value : "",
        telefone: campoTelefone ? campoTelefone.value : "",
        referencia: campoReferencia ? campoReferencia.value : "",
        ideia: campoIdeia ? campoIdeia.value : "",
        ideiaAutoPreenchida: estado.ideiaAutoPreenchida
      }));
    } catch (err) {}
  }

  /* ----- máscara automática de telefone brasileiro ----- */
  function formatarTelefoneBR(valor) {
    var digits = valor.replace(/\D/g, "").slice(0, 11);
    if (!digits) return "";
    if (digits.length <= 2) return "(" + digits;
    if (digits.length <= 6) return "(" + digits.slice(0, 2) + ") " + digits.slice(2);
    if (digits.length <= 10) return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 6) + "-" + digits.slice(6);
    return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
  }

  /* ----- escape e renderização rica da prévia WhatsApp ----- */
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatarPreviewWhatsAppHTML(texto) {
    return escapeHtml(texto)
      .replace(/\*([^*\n]+)\*/g, "<strong>$1</strong>")
      .replace(/_([^_\n]+)_/g, "<em>$1</em>");
  }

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
        abertos[canal.chave] = textoWhatsAppAtual;
        atualizarProgresso(textoWhatsAppAtual);
      });
    });
  });

  gmailLinks.forEach(function (el) {
    el.addEventListener("click", function () {
      abertos.email = textoWhatsAppAtual;
      atualizarProgresso(textoWhatsAppAtual);
    });
  });

  function syncGroup(container, attr, value) {
    if (!container) return;
    container.querySelectorAll("[" + attr + "]").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.getAttribute(attr) === value));
    });
  }

  function renderPresets() {
    if (!presetsRow) return;
    presetsRow.innerHTML = "";
    var lista = PRESETS[estado.tipo] || [];
    lista.forEach(function (preset) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "preset-card";
      b.setAttribute("data-preset", preset.id);
      b.setAttribute("aria-pressed", String(estado.presetAtivo === preset.id));
      b.innerHTML =
        '<span class="preset-title">' + escapeHtml(preset.titulo) + "</span>" +
        '<span class="preset-desc">' + escapeHtml(preset.desc) + "</span>";
      b.addEventListener("click", function () {
        aplicarPreset(preset);
      });
      presetsRow.appendChild(b);
    });
  }

  function aplicarPreset(preset) {
    estado.presetAtivo = preset.id;
    var novoMapa = {};
    preset.recursos.forEach(function (r) { novoMapa[r] = true; });
    estado.recursosPorTipo[estado.tipo] = novoMapa;

    if (preset.publico) {
      estado.publico = preset.publico;
      syncGroup(publicoRow, "data-publico", estado.publico);
    }

    estado.integracoes = {};
    (preset.integracoes || []).forEach(function (integ) {
      estado.integracoes[integ] = true;
    });

    if (campoIdeia && (!campoIdeia.value.trim() || estado.ideiaAutoPreenchida)) {
      campoIdeia.value = preset.ideia || "";
      estado.ideiaAutoPreenchida = true;
    }

    renderPresets();
    renderRecursos();
    renderIntegracoes();
    atualizar();
    showToast("Modelo \"" + preset.titulo.replace(/^[^\wÀ-ÿ]+/, "").trim() + "\" aplicado automaticamente!");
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
        estado.presetAtivo = "";
        b.setAttribute("aria-pressed", String(!!mapa[nome]));
        renderPresets();
        atualizar();
      });
      recursosRow.appendChild(b);
    });
  }

  function renderIntegracoes() {
    if (!integracoesRow) return;
    integracoesRow.innerHTML = "";
    INTEGRACOES_OPCOES.forEach(function (nome) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = nome;
      b.setAttribute("aria-pressed", String(!!estado.integracoes[nome]));
      b.addEventListener("click", function () {
        if (nome === "Nenhuma por enquanto") {
          var marcar = !estado.integracoes[nome];
          estado.integracoes = marcar ? { "Nenhuma por enquanto": true } : {};
        } else {
          delete estado.integracoes["Nenhuma por enquanto"];
          estado.integracoes[nome] = !estado.integracoes[nome];
        }
        renderIntegracoes();
        atualizar();
      });
      integracoesRow.appendChild(b);
    });
  }

  function calcularCompletude(escolhidos, integracoesSelecionadas, nome, segmento, telefone, referencia, ideia) {
    var score = 30; /* tipo + estágio + público + prazo já definidos */
    if (escolhidos.length >= 1) score += 15;
    if (escolhidos.length >= 3) score += 10;
    if (integracoesSelecionadas.length >= 1) score += 10;
    if (estado.orcamento && estado.orcamento !== "Quero orientação da equipe") score += 5;
    if (nome) score += 10;
    if (segmento) score += 5;
    if (telefone || referencia) score += 5;
    if (ideia) score += 10;
    return Math.min(100, score);
  }

  function estimarNivelEscopo(qtdRecursos) {
    if (estado.tipo === "combo") return "Projeto integrado";
    if (qtdRecursos === 0) return "Escopo a definir";
    if (qtdRecursos <= 3) return "Escopo essencial";
    if (qtdRecursos <= 6) return "Escopo intermediário";
    return "Escopo completo";
  }

  function montarMensagens() {
    var mapa = estado.recursosPorTipo[estado.tipo] || {};
    var escolhidos = RECURSOS[estado.tipo].filter(function (n) { return !!mapa[n]; });
    var integracoesSel = INTEGRACOES_OPCOES.filter(function (n) { return !!estado.integracoes[n]; });

    var nome = campoNome ? campoNome.value.trim() : "";
    var segmento = campoSegmento ? campoSegmento.value.trim() : "";
    var telefone = campoTelefone ? campoTelefone.value.trim() : "";
    var referencia = campoReferencia ? campoReferencia.value.trim() : "";
    var ideia = campoIdeia ? campoIdeia.value.trim() : "";

    var nivelEscopo = estimarNivelEscopo(escolhidos.length);
    var div = "━━━━━━━━━━━━━━━━━━━━";

    var wa = [
      "*SOLICITAÇÃO DE ORÇAMENTO — STARK SOLUTIONS*",
      div,
      "",
      "📌 *PROJETO*",
      "• Tipo: *" + NOMES[estado.tipo] + "*",
      "• Estágio: " + estado.estagio,
      "• Público: " + estado.publico,
      "• Perfil estimado: " + nivelEscopo,
      "",
      "🧩 *RECURSOS DESEJADOS*" + (escolhidos.length ? " (" + escolhidos.length + ")" : "")
    ];

    if (escolhidos.length) {
      escolhidos.forEach(function (item) { wa.push("• " + item); });
    } else {
      wa.push("• A definir junto com a equipe");
    }

    wa.push("");
    wa.push("🎨 *IDENTIDADE & INTEGRAÇÕES*");
    wa.push("• Marca / Visual: " + estado.identidade);
    wa.push("• Integrações: " + (integracoesSel.length ? integracoesSel.join(", ") : "A definir"));
    if (referencia) {
      wa.push("• Referência / Site atual: " + referencia);
    }

    wa.push("");
    wa.push("🗓️ *PRAZO & INVESTIMENTO*");
    wa.push("• Prazo ideal: *" + estado.prazo + "*");
    wa.push("• Investimento: " + estado.orcamento);

    if (nome || segmento || telefone) {
      wa.push("");
      wa.push("👤 *DADOS PARA CONTATO*");
      if (nome) wa.push("• Nome / Empresa: *" + nome + "*");
      if (segmento) wa.push("• Segmento: " + segmento);
      if (telefone) wa.push("• WhatsApp: " + telefone);
    }

    if (ideia) {
      wa.push("");
      wa.push("📝 *DETALHES DA IDEIA*");
      wa.push(ideia);
    }

    wa.push("");
    wa.push(div);
    wa.push("_Briefing montado pelo site Stark Solutions_");

    var textoWa = wa.join("\n");
    var textoEmail = textoWa.replace(/\*([^*\n]+)\*/g, "$1").replace(/_([^_\n]+)_/g, "$1");

    return {
      textoWa: textoWa,
      textoEmail: textoEmail,
      escolhidos: escolhidos,
      integracoesSel: integracoesSel,
      nome: nome,
      segmento: segmento,
      telefone: telefone,
      referencia: referencia,
      ideia: ideia,
      nivelEscopo: nivelEscopo
    };
  }

  function atualizar() {
    var dados = montarMensagens();
    textoWhatsAppAtual = dados.textoWa;
    textoEmailAtual = dados.textoEmail;

    if (briefText) {
      briefText.innerHTML = formatarPreviewWhatsAppHTML(dados.textoWa);
    }

    if (briefScopeSummary) {
      var qtdTexto = dados.escolhidos.length === 1
        ? "1 recurso"
        : dados.escolhidos.length + " recursos";
      briefScopeSummary.textContent = NOMES_CURTOS[estado.tipo] + " · " + qtdTexto + " · " + dados.nivelEscopo;
    }

    var pct = calcularCompletude(
      dados.escolhidos,
      dados.integracoesSel,
      dados.nome,
      dados.segmento,
      dados.telefone,
      dados.referencia,
      dados.ideia
    );
    if (briefMeterPct) briefMeterPct.textContent = pct + "%";
    if (briefMeterBar) {
      briefMeterBar.style.width = pct + "%";
      briefMeterBar.classList.toggle("is-complete", pct >= 85);
    }
    if (briefMeterLabel) {
      if (pct >= 85) {
        briefMeterLabel.textContent = "Orçamento completo · Pronto para proposta ✓";
      } else if (pct >= 60) {
        briefMeterLabel.textContent = "Bom detalhamento · Já dá para enviar";
      } else {
        briefMeterLabel.textContent = "Selecione recursos ou um modelo pronto";
      }
    }

    var codWa = encodeURIComponent(dados.textoWa);
    var codEmail = encodeURIComponent(dados.textoEmail);
    var assunto = "Orçamento — " + NOMES_CURTOS[estado.tipo] + " | Stark Solutions";
    if (dados.nome) assunto += " (" + dados.nome + ")";
    var assuntoCod = encodeURIComponent(assunto);

    var hrefs = [
      "https://api.whatsapp.com/send?phone=5562999379260&text=" + codWa,
      "https://api.whatsapp.com/send?phone=5562998772449&text=" + codWa,
      "mailto:flowixsheva@gmail.com?subject=" + assuntoCod + "&body=" + codEmail
    ];
    canais.forEach(function (canal, i) {
      canal.els.forEach(function (el) { el.href = hrefs[i]; });
    });

    var gmailHref = "https://mail.google.com/mail/?view=cm&fs=1&to=flowixsheva@gmail.com&su=" + assuntoCod + "&body=" + codEmail;
    gmailLinks.forEach(function (el) { el.href = gmailHref; });

    atualizarProgresso(dados.textoWa);
    salvarEstado();
  }

  /* ----- listeners dos seletores ----- */
  if (tipoRow) {
    tipoRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tipo]");
      if (!btn) return;
      estado.tipo = btn.getAttribute("data-tipo");
      estado.presetAtivo = "";
      syncGroup(tipoRow, "data-tipo", estado.tipo);
      renderPresets();
      renderRecursos();
      atualizar();
    });
  }

  if (estagioRow) {
    estagioRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-estagio]");
      if (!btn) return;
      estado.estagio = btn.getAttribute("data-estagio");
      syncGroup(estagioRow, "data-estagio", estado.estagio);
      atualizar();
    });
  }

  if (publicoRow) {
    publicoRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-publico]");
      if (!btn) return;
      estado.publico = btn.getAttribute("data-publico");
      syncGroup(publicoRow, "data-publico", estado.publico);
      atualizar();
    });
  }

  if (identidadeRow) {
    identidadeRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-identidade]");
      if (!btn) return;
      estado.identidade = btn.getAttribute("data-identidade");
      syncGroup(identidadeRow, "data-identidade", estado.identidade);
      atualizar();
    });
  }

  if (prazoRow) {
    prazoRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-prazo]");
      if (!btn) return;
      estado.prazo = btn.getAttribute("data-prazo");
      syncGroup(prazoRow, "data-prazo", estado.prazo);
      atualizar();
    });
  }

  if (orcamentoRow) {
    orcamentoRow.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-orcamento]");
      if (!btn) return;
      estado.orcamento = btn.getAttribute("data-orcamento");
      syncGroup(orcamentoRow, "data-orcamento", estado.orcamento);
      atualizar();
    });
  }

  if (btnSelectEssentials) {
    btnSelectEssentials.addEventListener("click", function () {
      var mapa = estado.recursosPorTipo[estado.tipo] || {};
      (ESSENCIAIS[estado.tipo] || []).forEach(function (r) { mapa[r] = true; });
      estado.recursosPorTipo[estado.tipo] = mapa;
      renderRecursos();
      atualizar();
      showToast("Recursos essenciais de " + NOMES_CURTOS[estado.tipo] + " selecionados!");
    });
  }

  if (btnClearRecursos) {
    btnClearRecursos.addEventListener("click", function () {
      estado.recursosPorTipo[estado.tipo] = {};
      estado.presetAtivo = "";
      renderPresets();
      renderRecursos();
      atualizar();
    });
  }

  if (campoNome) campoNome.addEventListener("input", atualizar);
  if (campoSegmento) campoSegmento.addEventListener("input", atualizar);
  if (campoReferencia) campoReferencia.addEventListener("input", atualizar);
  if (campoTelefone) {
    campoTelefone.addEventListener("input", function () {
      var pos = campoTelefone.selectionStart;
      var antes = campoTelefone.value.length;
      campoTelefone.value = formatarTelefoneBR(campoTelefone.value);
      var depois = campoTelefone.value.length;
      if (pos !== null) {
        var novoPos = Math.max(0, pos + (depois - antes));
        try { campoTelefone.setSelectionRange(novoPos, novoPos); } catch (err) {}
      }
      atualizar();
    });
  }
  if (campoIdeia) {
    campoIdeia.addEventListener("input", function () {
      estado.ideiaAutoPreenchida = false;
      atualizar();
    });
  }

  if (btnReset) {
    btnReset.addEventListener("click", function () {
      estado = criarEstadoInicial();
      abertos = {};
      if (campoNome) campoNome.value = "";
      if (campoSegmento) campoSegmento.value = "";
      if (campoTelefone) campoTelefone.value = "";
      if (campoReferencia) campoReferencia.value = "";
      if (campoIdeia) campoIdeia.value = "";
      syncAllGroups();
      renderPresets();
      renderRecursos();
      renderIntegracoes();
      atualizar();
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (err) {}
      showToast("Orçamento limpo. Pronto para começar de novo.");
    });
  }

  /* ----- atalhos interativos da seção Serviços -> Orçamento ----- */
  document.querySelectorAll("[data-select-tipo]").forEach(function (el) {
    el.addEventListener("click", function () {
      var tipo = el.getAttribute("data-select-tipo");
      var recurso = el.getAttribute("data-select-recurso");
      if (tipo && NOMES[tipo]) {
        estado.tipo = tipo;
        estado.presetAtivo = "";
        if (recurso && RECURSOS[tipo].indexOf(recurso) !== -1) {
          estado.recursosPorTipo[tipo][recurso] = true;
        }
        syncGroup(tipoRow, "data-tipo", estado.tipo);
        renderPresets();
        renderRecursos();
        atualizar();
      }
      var target = document.getElementById("briefing");
      if (target) {
        target.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth" });
      }
      showToast(
        recurso
          ? NOMES_CURTOS[tipo] + " + \"" + recurso + "\" adicionado ao orçamento."
          : NOMES_CURTOS[tipo] + " selecionado no orçamento."
      );
    });
  });

  /* ----- cópia e compartilhamento (sem bug de duplo clique) ----- */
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
      copiarTexto(textoWhatsAppAtual, btn, "Mensagem copiada! Cole no WhatsApp");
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
          title: "Orçamento — Stark Solutions",
          text: textoWhatsAppAtual
        }).catch(function () {});
      });
    });
  }

  function syncAllGroups() {
    syncGroup(tipoRow, "data-tipo", estado.tipo);
    syncGroup(estagioRow, "data-estagio", estado.estagio);
    syncGroup(publicoRow, "data-publico", estado.publico);
    syncGroup(identidadeRow, "data-identidade", estado.identidade);
    syncGroup(prazoRow, "data-prazo", estado.prazo);
    syncGroup(orcamentoRow, "data-orcamento", estado.orcamento);
  }

  /* ----- inicialização ----- */
  if (campoNome && estado.nome) campoNome.value = estado.nome;
  if (campoSegmento && estado.segmento) campoSegmento.value = estado.segmento;
  if (campoTelefone && estado.telefone) campoTelefone.value = estado.telefone;
  if (campoReferencia && estado.referencia) campoReferencia.value = estado.referencia;
  if (campoIdeia && estado.ideia) campoIdeia.value = estado.ideia;

  syncAllGroups();
  renderPresets();
  renderRecursos();
  renderIntegracoes();
  atualizar();

  var anoEl = document.getElementById("ano");
  if (anoEl) anoEl.textContent = String(new Date().getFullYear());
})();
