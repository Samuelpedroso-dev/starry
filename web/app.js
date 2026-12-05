// Starry, a interface. Conversas com nome, galeria, hub de modelos, ajustes, voz, sons e o ceu animado.
// Os motores continuam os mesmos, o modelo de formas roda em workers na CPU e o geral em WebGPU (geral.js).
(() => {
  const $ = (id) => document.getElementById(id);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const area = () => $("rolagem");
  const rolarFim = (suave = true) => setTimeout(() => area().scrollTo({ top: area().scrollHeight, behavior: suave ? "smooth" : "auto" }), 40);
  const NUC = Math.max(1, Math.min(4, navigator.hardwareConcurrency || 2));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sorteia = (a) => a[Math.floor(Math.random() * a.length)];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ---------- ajustes guardados no navegador ----------
  const AJ_PADRAO = { lingua: (navigator.language || "en").startsWith("pt") ? "pt" : "en", som: true, volume: 0.5, ceu: true, movimento: true,
                      passos: 30, guidance: 4, semente: "", lado: "aberto", modelo: "geral" };
  let aj = { ...AJ_PADRAO };
  try { aj = { ...AJ_PADRAO, ...JSON.parse(localStorage.getItem("starry.ajustes") || "{}") }; } catch (e) {}
  const salvarAj = () => { try { localStorage.setItem("starry.ajustes", JSON.stringify(aj)); } catch (e) {} };

  // ---------- textos em ingles e portugues ----------
  const T = {
    en: {
      novo: "New chat", recolherLado: "Collapse sidebar", criar: "Create", galeria: "Gallery", hub: "Model hub", treinoVivo: "Live training", codigo: "Source code",
      conversas: "Chats", semConversas: "Your chats will appear here", buscar: "Search chats",
      treinoTit: "Training in progress", treinoBt: "Watch it live", ajustes: "Settings",
      heroA: "What will you", heroB: "dream", heroC: "tonight?",
      heroSub: "A 120 million parameter image model trained from scratch, running entirely on your own graphics card.",
      embaralhar: "Shuffle", surpresa: "Surprise me", palavras: "Words", gerarTit: "Generate",
      ph: "Describe the image you want to see", phFormas: "um triângulo azul grande no centro",
      ouvindo: "Listening, speak your prompt", vozNao: "Voice input needs Chrome or Edge",
      vozTit: "Speak your prompt", carregando: "loading", passoTreino: "training step",
      refazer: "Redo", editar: "Edit", baixar: "Download", variacoes: "Variations", copiar: "Copy prompt", fechar: "Close", usarPrompt: "Use prompt",
      naFila: "queued", carregandoModelo: "loading the model", gerando: "generating", pronto: "done in", falhou: "could not generate",
      doHistorico: "saved", passos: "steps", sementeCurta: "seed",
      cartGeralT: "Starry General", cartGeralD: "Any prompt in English or Portuguese, 128 by 128, on WebGPU.",
      cartFormasT: "Starry Shapes", cartFormasD: "The first model, shapes and colors at 32 by 32, runs on any CPU.",
      cartTreinoT: "Live training", cartTreinoD: "Watch real images go through the network as it learns.",
      galTit: "Gallery", galSub: "Every image you generated, newest first.", galVazia: "Nothing here yet. Generate something and it will show up.",
      hubTit: "Model hub", hubSub: "Every Starry model, what it can do and how far its training is.",
      usar: "Use this model", emUso: "In use", embreve: "Coming soon", parametros: "Parameters", resolucao: "Resolution", roda: "Runs on",
      treino: "Training", arquitetura: "Architecture", dados: "Data", estado: "Status", treinando: "Training now", estavel: "Stable",
      planejado: "Planned", progresso: "progress",
      cfgTit: "Settings", aba1: "General", aba2: "Generation", aba3: "Data", aba4: "About",
      lingua: "Language", sons: "Interface sounds", volume: "Volume", ceu: "Animated starry sky", movimento: "Motion and effects",
      passosL: "Steps", passosD: "More steps give cleaner images and take longer.", guidanceL: "Guidance", guidanceD: "How strongly the image follows the prompt.",
      sementeL: "Seed", sementeD: "Leave empty for a random seed. The same seed repeats an image.", aleatoria: "random",
      armazenamento: "Stored on this device", limpar: "Delete every chat", limparConf: "Click again to delete everything", limpo: "All chats deleted",
      exportarTudo: "Download every image", sobreTxt: "Starry is a text to image Diffusion Transformer trained from scratch on free GPUs by Samuel Pedroso. The generator is trained from zero, on top of a frozen multilingual CLIP text encoder and the Stable Diffusion VAE.",
      renomear: "Rename", apagar: "Delete", apagarConf: "Click again to delete", exportarConv: "Download this chat",
      semTitulo: "New chat", copiado: "Prompt copied", salvo: "Saved", renomeado: "Chat renamed", apagado: "Chat deleted",
      escolherModelo: "Choose a model", palavrasDesconhecidas: "Crossed out words are not in this model's vocabulary and were ignored.",
      naoCarregou: "Could not load the model. Serve the page over HTTP.", nucleos: "CPU cores in use", imagens: "images", conversa: "chat",
    },
    pt: {
      novo: "Nova conversa", recolherLado: "Recolher barra lateral", criar: "Criar", galeria: "Galeria", hub: "Hub de modelos", treinoVivo: "Treino ao vivo", codigo: "Código fonte",
      conversas: "Conversas", semConversas: "Suas conversas aparecem aqui", buscar: "Buscar conversas",
      treinoTit: "Treino em andamento", treinoBt: "Ver ao vivo", ajustes: "Ajustes",
      heroA: "O que você vai", heroB: "sonhar", heroC: "hoje?",
      heroSub: "Um modelo de imagem de 120 milhões de parâmetros treinado do zero, rodando inteiro na sua placa de vídeo.",
      embaralhar: "Embaralhar", surpresa: "Surpreenda me", palavras: "Palavras", gerarTit: "Gerar",
      ph: "Descreva a imagem que você quer ver", phFormas: "um triângulo azul grande no centro",
      ouvindo: "Ouvindo, fale o seu prompt", vozNao: "A entrada por voz precisa do Chrome ou do Edge",
      vozTit: "Falar o prompt", carregando: "carregando", passoTreino: "passo de treino",
      refazer: "Refazer", editar: "Editar", baixar: "Baixar", variacoes: "Variações", copiar: "Copiar prompt", fechar: "Fechar", usarPrompt: "Usar prompt",
      naFila: "na fila", carregandoModelo: "carregando o modelo", gerando: "gerando", pronto: "pronto em", falhou: "não foi possível gerar",
      doHistorico: "salvo", passos: "passos", sementeCurta: "semente",
      cartGeralT: "Starry General", cartGeralD: "Qualquer prompt em inglês ou português, 128 por 128, na WebGPU.",
      cartFormasT: "Starry Shapes", cartFormasD: "O primeiro modelo, formas e cores em 32 por 32, roda em qualquer CPU.",
      cartTreinoT: "Treino ao vivo", cartTreinoD: "Veja imagens reais passando pela rede enquanto ela aprende.",
      galTit: "Galeria", galSub: "Todas as imagens que você gerou, das mais novas para as mais antigas.", galVazia: "Nada aqui ainda. Gere algo e aparece aqui.",
      hubTit: "Hub de modelos", hubSub: "Todos os modelos Starry, o que cada um faz e em que ponto está o treino.",
      usar: "Usar este modelo", emUso: "Em uso", embreve: "Em breve", parametros: "Parâmetros", resolucao: "Resolução", roda: "Roda em",
      treino: "Treino", arquitetura: "Arquitetura", dados: "Dados", estado: "Estado", treinando: "Treinando agora", estavel: "Estável",
      planejado: "Planejado", progresso: "progresso",
      cfgTit: "Ajustes", aba1: "Geral", aba2: "Geração", aba3: "Dados", aba4: "Sobre",
      lingua: "Idioma", sons: "Sons da interface", volume: "Volume", ceu: "Céu estrelado animado", movimento: "Movimento e efeitos",
      passosL: "Passos", passosD: "Mais passos deixam a imagem mais limpa e demoram mais.", guidanceL: "Guidance", guidanceD: "O quanto a imagem segue o prompt.",
      sementeL: "Semente", sementeD: "Deixe vazio para uma semente aleatória. A mesma semente repete a imagem.", aleatoria: "aleatória",
      armazenamento: "Guardado neste aparelho", limpar: "Apagar todas as conversas", limparConf: "Clique de novo para apagar tudo", limpo: "Conversas apagadas",
      exportarTudo: "Baixar todas as imagens", sobreTxt: "Starry é um Diffusion Transformer de texto para imagem treinado do zero em GPUs gratuitas por Samuel Pedroso. O gerador é treinado do zero, sobre um encoder de texto CLIP multilíngue e o VAE do Stable Diffusion, os dois congelados.",
      renomear: "Renomear", apagar: "Apagar", apagarConf: "Clique de novo para apagar", exportarConv: "Baixar esta conversa",
      semTitulo: "Nova conversa", copiado: "Prompt copiado", salvo: "Salvo", renomeado: "Conversa renomeada", apagado: "Conversa apagada",
      escolherModelo: "Escolha um modelo", palavrasDesconhecidas: "As palavras riscadas não estão no vocabulário deste modelo e foram ignoradas.",
      naoCarregou: "Não foi possível carregar o modelo. Abra a página por HTTP.", nucleos: "núcleos de CPU em uso", imagens: "imagens", conversa: "conversa",
    },
  };
  const t = (k) => (T[aj.lingua] && T[aj.lingua][k]) ?? T.en[k] ?? k;
  function traduzir() {
    document.documentElement.lang = aj.lingua === "pt" ? "pt-BR" : "en";
    $$("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
    $$("[data-t-title]").forEach((el) => { el.title = t(el.dataset.tTitle); el.setAttribute("aria-label", t(el.dataset.tTitle)); });
    $$("[data-t-ph]").forEach((el) => (el.placeholder = t(el.dataset.tPh)));
    atualizarPlaceholder(); montarSugestoes(); desenharConversas(); desenharHub(); desenharMenuModelo(); atualizarTitulo();
    if (vistaAtual === "galeria") desenharGaleria();
  }

  // ---------- sons sintetizados, sem arquivos ----------
  let ac = null;
  function som(tipo) {
    if (!aj.som) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const agora = ac.currentTime, vol = 0.18 * aj.volume;
      const tom = (f, d, tipoOnda = "sine", ini = 0, f2 = null, v = vol) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = tipoOnda; o.frequency.setValueAtTime(f, agora + ini);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, agora + ini + d);
        g.gain.setValueAtTime(0.0001, agora + ini); g.gain.exponentialRampToValueAtTime(v, agora + ini + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, agora + ini + d);
        o.connect(g).connect(ac.destination); o.start(agora + ini); o.stop(agora + ini + d + 0.02);
      };
      if (tipo === "clique") tom(1800, 0.05, "triangle", 0, 1200, vol * 0.5);
      else if (tipo === "hover") tom(2400, 0.03, "sine", 0, null, vol * 0.12);
      else if (tipo === "abrir") { tom(520, 0.12, "sine", 0, 780, vol * 0.6); }
      else if (tipo === "fechar") { tom(700, 0.1, "sine", 0, 420, vol * 0.5); }
      else if (tipo === "enviar") { tom(330, 0.28, "sine", 0, 990, vol); tom(660, 0.22, "triangle", 0.04, 1320, vol * 0.4); }
      else if (tipo === "pronto") { [784, 988, 1175, 1568].forEach((f, i) => tom(f, 0.5, "sine", i * 0.07, null, vol * 0.55)); }
      else if (tipo === "voz") { tom(880, 0.09, "sine", 0, null, vol * 0.6); tom(1320, 0.12, "sine", 0.09, null, vol * 0.6); }
      else if (tipo === "erro") { tom(240, 0.25, "sawtooth", 0, 160, vol * 0.35); }
    } catch (e) {}
  }

  // ---------- aviso flutuante ----------
  let tToast = null;
  function aviso(txt) {
    const el = $("toast"); el.textContent = txt; el.classList.add("on");
    clearTimeout(tToast); tToast = setTimeout(() => el.classList.remove("on"), 2200);
  }

  // ---------- imagens guardadas no IndexedDB, conversas no localStorage ----------
  const BANCO = (() => {
    let db = null;
    const abrir = () => db ? Promise.resolve(db) : new Promise((ok, erro) => {
      const r = indexedDB.open("starry", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("imgs");
      r.onsuccess = () => ok(db = r.result); r.onerror = () => erro(r.error);
    });
    const op = (modo, f) => abrir().then((d) => new Promise((ok, erro) => {
      const tx = d.transaction("imgs", modo), st = tx.objectStore("imgs"), r = f(st);
      tx.oncomplete = () => ok(r && r.result); tx.onerror = () => erro(tx.error);
    }));
    return { por: (k, v) => op("readwrite", (s) => s.put(v, k)), pega: (k) => op("readonly", (s) => s.get(k)),
             tira: (k) => op("readwrite", (s) => s.delete(k)), limpa: () => op("readwrite", (s) => s.clear()) };
  })();
  let conversas = [];
  try { conversas = JSON.parse(localStorage.getItem("starry.conversas.v1") || "[]"); } catch (e) {}
  const salvarConversas = () => { try { localStorage.setItem("starry.conversas.v1", JSON.stringify(conversas)); } catch (e) {} };
  let atual = null; // id da conversa aberta
  const convAtual = () => conversas.find((c) => c.id === atual) || null;

  function nomeDoPrompt(p) {
    const s = p.trim().replace(/\s+/g, " ");
    const n = s.charAt(0).toUpperCase() + s.slice(1);
    return n.length > 40 ? n.slice(0, 38).trim() + "…" : n;
  }

  // traz o historico da versao antiga para uma conversa
  async function migrarAntigo() {
    let itens = [];
    try { itens = JSON.parse(localStorage.getItem("minit2i.historico.v1") || "[]"); } catch (e) { return; }
    if (!itens.length || conversas.some((c) => c.migrada)) return;
    const c = { id: uid(), nome: aj.lingua === "pt" ? "Gerações anteriores" : "Earlier generations", criada: Date.now(), atual: Date.now(), jobs: [], migrada: true };
    for (const it of itens) { const jid = uid(); c.jobs.push({ id: jid, d: it.d, quando: Date.now() }); await BANCO.por(jid, it.img).catch(() => {}); }
    conversas.unshift(c); salvarConversas();
    try { localStorage.removeItem("minit2i.historico.v1"); } catch (e) {}
  }

  // ---------- lista de conversas na barra lateral ----------
  let filtro = "", apagando = null;
  function desenharConversas() {
    const box = $("conversas"); box.innerHTML = "";
    const lista = conversas.filter((c) => !filtro || c.nome.toLowerCase().includes(filtro)).sort((a, b) => b.atual - a.atual);
    if (!lista.length) { box.innerHTML = `<p class="vazio-s">${esc(t("semConversas"))}</p>`; return; }
    for (const c of lista) {
      const li = document.createElement("div");
      li.className = "conv" + (c.id === atual ? " on" : "");
      li.innerHTML = `<button class="conv-nome" title="${esc(c.nome)}">${esc(c.nome)}</button>
        <span class="conv-acoes"><button class="mini" data-a="ren" title="${esc(t("renomear"))}">${ICONE.lapis}</button>
        <button class="mini" data-a="del" title="${esc(t("apagar"))}">${ICONE.lixo}</button></span>`;
      li.querySelector(".conv-nome").onclick = () => { abrirConversa(c.id); fecharLadoMovel(); };
      li.querySelector(".conv-nome").ondblclick = () => renomearInline(li, c);
      li.querySelector('[data-a="ren"]').onclick = (e) => { e.stopPropagation(); renomearInline(li, c); };
      const del = li.querySelector('[data-a="del"]');
      del.onclick = (e) => {
        e.stopPropagation();
        if (apagando !== c.id) { apagando = c.id; del.classList.add("perigo"); del.title = t("apagarConf"); aviso(t("apagarConf")); setTimeout(() => { if (apagando === c.id) { apagando = null; del.classList.remove("perigo"); } }, 2500); return; }
        apagarConversa(c.id);
      };
      box.appendChild(li);
    }
  }
  function renomearInline(li, c) {
    const nomeEl = li.querySelector(".conv-nome");
    const inp = document.createElement("input"); inp.className = "conv-input"; inp.value = c.nome; inp.maxLength = 60;
    nomeEl.replaceWith(inp); inp.focus(); inp.select();
    const ok = () => { const v = inp.value.trim(); if (v && v !== c.nome) { c.nome = v; salvarConversas(); aviso(t("renomeado")); som("clique"); } desenharConversas(); atualizarTitulo(); };
    inp.onkeydown = (e) => { if (e.key === "Enter") inp.blur(); if (e.key === "Escape") { inp.value = c.nome; inp.blur(); } };
    inp.onblur = ok;
  }
  async function apagarConversa(id) {
    const c = conversas.find((x) => x.id === id); if (!c) return;
    for (const j of c.jobs) BANCO.tira(j.id).catch(() => {});
    conversas = conversas.filter((x) => x.id !== id); salvarConversas(); apagando = null;
    if (atual === id) novaConversa(); else desenharConversas();
    som("fechar"); aviso(t("apagado"));
  }
  function atualizarTitulo() {
    const c = convAtual(); const el = $("titulo-conv");
    el.textContent = c ? c.nome : t("semTitulo");
    el.classList.toggle("vazio", !c);
    $("exportar-conv").disabled = !c || !c.jobs.length;
  }
  $("titulo-conv").onclick = () => {
    const c = convAtual(); if (!c) return;
    const el = $("titulo-conv"); el.contentEditable = "true"; el.focus();
    document.getSelection().selectAllChildren(el);
  };
  $("titulo-conv").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } if (e.key === "Escape") { e.target.textContent = convAtual()?.nome || ""; e.target.blur(); } };
  $("titulo-conv").onblur = () => {
    const el = $("titulo-conv"); el.contentEditable = "false"; const c = convAtual(); if (!c) return;
    const v = el.textContent.trim(); if (v && v !== c.nome) { c.nome = v.slice(0, 60); salvarConversas(); desenharConversas(); aviso(t("renomeado")); }
    atualizarTitulo();
  };

  function novaConversa() {
    atual = null; $("feed").innerHTML = ""; trabalhos.clear();
    document.body.classList.remove("tem-feed"); atualizarTitulo(); desenharConversas(); mostrarVista("chat");
    montarSugestoes(); setTimeout(() => $("prompt").focus(), 50);
  }
  async function abrirConversa(id) {
    const c = conversas.find((x) => x.id === id); if (!c) return;
    atual = id; $("feed").innerHTML = ""; trabalhos.clear(); mostrarVista("chat");
    if (c.modelo && c.modelo !== modo) mudarModo(c.modelo, false);
    for (const j of c.jobs) {
      const tr = criarCartao(j.d, j.id);
      tr.cels.forEach((cel) => { cel.pronta = true; cel.el.classList.remove("gerando"); });
      tr.tempo.textContent = new Date(j.quando).toLocaleDateString(aj.lingua === "pt" ? "pt-BR" : "en-US", { day: "numeric", month: "short" });
      tr.barra.parentElement.hidden = true; tr.botoes.forEach((b) => (b.disabled = false));
      BANCO.pega(j.id).then((imgs) => (imgs || []).forEach((src, i) => desenharSrc(tr, i, src))).catch(() => {});
    }
    document.body.classList.toggle("tem-feed", c.jobs.length > 0);
    atualizarTitulo(); desenharConversas(); rolarFim(false); som("clique");
  }
  function desenharSrc(tr, i, src) {
    const im = new Image();
    im.onload = () => { const cel = tr.cels[i]; if (!cel) return; if (cel.canvas.width !== im.width) { cel.canvas.width = cel.canvas.height = im.width; tr.S = im.width; } cel.ctx.drawImage(im, 0, 0); };
    im.src = src;
  }
  function garantirConversa(prompt) {
    let c = convAtual();
    if (!c) { c = { id: uid(), nome: nomeDoPrompt(prompt), criada: Date.now(), atual: Date.now(), jobs: [], modelo: modo }; conversas.unshift(c); atual = c.id; }
    c.atual = Date.now(); c.modelo = modo; salvarConversas(); desenharConversas(); atualizarTitulo();
    return c;
  }

  // ---------- motor do modelo de formas ----------
  let cfg = null, tokenizador = null, livres = [], fila = [], trabalhos = new Map(), contador = 0;
  const tira = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  function tokenizar(texto) {
    const L = cfg.maxlen, tok = new Array(L).fill(0), palavras = [];
    let n = 0;
    for (const p of texto.toLowerCase().split(/\s+/).filter(Boolean)) {
      const id = tokenizador.stoi[p] ?? tokenizador.sem[tira(p)];
      const ok = id !== undefined && id >= 2 && n < L;
      if (ok) tok[n++] = id;
      palavras.push({ p, ok });
    }
    if (n === 0) tok[0] = 1;
    return { tok, palavras };
  }
  function estado(txt, pulsando = true) {
    $("estado-txt").textContent = txt;
    $("estado").classList.toggle("ativo", pulsando && !!txt);
  }
  function despachar() {
    while (livres.length && fila.length) { const w = livres.pop(), job = fila.shift(); w.ocupado = job; w.postMessage(job.msg); }
  }
  function aoMensagem(w, e) {
    const d = e.data;
    if (d.tipo === "pronto") { livres.push(w); despachar(); return; }
    if (d.tipo !== "passo") return;
    const tr = trabalhos.get(d.id); if (!tr) { if (d.fim) { w.ocupado = null; livres.push(w); despachar(); } return; }
    const cel = tr.cels[d.idx];
    cel.ctx.putImageData(new ImageData(d.rgba, cfg.img, cfg.img), 0, 0);
    cel.pct.textContent = d.fim ? "" : Math.round(100 * d.passo / d.total) + "%";
    tr.prog[d.idx] = d.passo / d.total;
    tr.barra.style.width = (100 * tr.prog.reduce((a, b) => a + b, 0) / 4) + "%";
    if (d.fim) {
      cel.el.classList.remove("gerando"); cel.pronta = true;
      w.ocupado = null; livres.push(w); despachar();
      if (tr.cels.every((c) => c.pronta)) concluir(tr);
    }
  }

  // ---------- cartao de cada geracao ----------
  function criarCartao(dados, jid = null) {
    document.body.classList.add("tem-feed");
    const el = document.createElement("article");
    el.className = "trab";
    const promptHTML = dados.palavras.map(({ p, ok }) => ok ? esc(p) : `<span class="ign">${esc(p)}</span>`).join(" ");
    const ign = dados.palavras.some((x) => !x.ok);
    const nomeModelo = dados.modelo === "geral" ? "Starry General" : "Starry Shapes";
    el.innerHTML = `
      <div class="bolha">${promptHTML || "…"}</div>
      <div class="resposta spot">
        <div class="cab"><span class="selo-modelo"><i class="estrela"></i>${nomeModelo}</span><span class="tempo">${esc(t("naFila"))}</span></div>
        <div class="grade"></div>
        <div class="info">
          <div class="meta"><span>${esc(t("sementeCurta"))} ${dados.sementes[0]}</span><span>${dados.passos} ${esc(t("passos"))}</span><span>guidance ${dados.guidance}</span></div>
          ${ign ? `<div class="nota">${esc(t("palavrasDesconhecidas"))}</div>` : ""}
          <div class="barra"><i style="width:0"></i></div>
          <div class="botoes">
            <button class="bt" data-a="refazer" disabled>${ICONE.refazer}<span>${esc(t("refazer"))}</span></button>
            <button class="bt" data-a="editar" disabled>${ICONE.lapis}<span>${esc(t("editar"))}</span></button>
            <button class="bt" data-a="baixar" disabled>${ICONE.baixar}<span>${esc(t("baixar"))}</span></button>
          </div>
        </div>
      </div>`;
    const grade = el.querySelector(".grade");
    const S = dados.tam || cfg?.img || 32;
    const tr = { id: ++contador, jid, el, dados, S, cels: [], prog: [0, 0, 0, 0], inicio: performance.now(),
                 barra: el.querySelector(".barra i"), tempo: el.querySelector(".tempo"), botoes: [...el.querySelectorAll(".botoes .bt")] };
    for (let i = 0; i < 4; i++) {
      const c = document.createElement("div"); c.className = "cel gerando";
      c.style.setProperty("--i", i);
      c.innerHTML = `<canvas width="${S}" height="${S}"${dados.modelo === "geral" ? ' style="image-rendering:auto"' : ""}></canvas><span class="pct"></span>`;
      const cv = c.querySelector("canvas");
      const cel = { el: c, ctx: cv.getContext("2d"), canvas: cv, pct: c.querySelector(".pct"), pronta: false };
      c.onclick = () => cel.pronta && abrirCaixa(tr.cels.map((x) => ({ canvas: x.canvas, d: tr.dados, tr })), i);
      tr.cels.push(cel); grade.appendChild(c);
    }
    el.querySelector('[data-a="refazer"]').onclick = () => { som("clique"); gerar(dados.prompt, dados.modelo); };
    el.querySelector('[data-a="editar"]').onclick = () => { som("clique"); $("prompt").value = dados.prompt; autoAltura(); $("prompt").focus(); };
    el.querySelector('[data-a="baixar"]').onclick = () => { som("clique"); baixarGrade([tr], dados.prompt); };
    $("feed").append(el);
    trabalhos.set(tr.id, tr);
    return tr;
  }

  async function concluir(tr) {
    const s = ((performance.now() - tr.inicio) / 1000).toFixed(1);
    tr.tempo.textContent = `${t("pronto")} ${s} s`;
    tr.barra.parentElement.hidden = true;
    tr.botoes.forEach((b) => (b.disabled = false));
    faisca(tr.el.querySelector(".grade")); som("pronto");
    // guarda na conversa atual
    const c = conversas.find((x) => x.id === tr.conv); if (!c) return;
    const jid = uid(); tr.jid = jid;
    c.jobs.push({ id: jid, d: tr.dados, quando: Date.now() }); c.atual = Date.now();
    if (c.jobs.length > 60) { const fora = c.jobs.shift(); BANCO.tira(fora.id).catch(() => {}); }
    salvarConversas(); atualizarTitulo(); desenharConversas();
    BANCO.por(jid, tr.cels.map((x) => x.canvas.toDataURL("image/png"))).catch(() => {});
  }

  // particulas quando as imagens ficam prontas
  function faisca(alvo) {
    if (!aj.movimento) return;
    const r = alvo.getBoundingClientRect();
    for (let i = 0; i < 22; i++) {
      const p = document.createElement("i"); p.className = "particula";
      const a = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 140;
      p.style.left = r.left + r.width / 2 + "px"; p.style.top = r.top + r.height / 2 + "px";
      p.style.setProperty("--dx", Math.cos(a) * dist + "px"); p.style.setProperty("--dy", Math.sin(a) * dist + "px");
      p.style.setProperty("--h", 260 + Math.random() * 70);
      document.body.appendChild(p); setTimeout(() => p.remove(), 1100);
    }
  }

  function lerAjustes() {
    const s = parseInt(aj.semente, 10);
    return { passos: +aj.passos, guidance: +aj.guidance, semente: Number.isFinite(s) ? s : Math.floor(Math.random() * 1e9) };
  }

  function gerarFormas(prompt, base = null) {
    const { tok, palavras } = tokenizar(prompt);
    const a = lerAjustes();
    const sementes = [0, 1, 2, 3].map((k) => a.semente + k * 7919);
    const tr = criarCartao({ prompt, palavras, sementes, passos: a.passos, guidance: a.guidance, modelo: "formas" });
    tr.conv = garantirConversa(prompt).id;
    tr.tempo.textContent = t("gerando");
    tr.cels.forEach((cel, i) => {
      if (base) cel.ctx.putImageData(new ImageData(new Uint8ClampedArray(base), cfg.img, cfg.img), 0, 0);
      fila.push({ msg: { tipo: "gerar", id: tr.id, idx: i, tok, semente: sementes[i], passos: a.passos, guidance: a.guidance,
                         base: base ? new Uint8ClampedArray(base) : null, forca: 0.6 } });
    });
    despachar();
  }

  let filaGeral = Promise.resolve(), modo = "formas", metaGeral = null;
  async function garantirGeral() {
    if (MiniGeral.pronto) return;
    const m = await MiniGeral.iniciar(GERAL_REPO, (txt) => estado(txt));
    metaGeral = m; estado(`${t("passoTreino")} ${m.passo.toLocaleString("en-US")}`, false); desenharHub();
  }
  function gerarGeral(prompt) {
    const a = lerAjustes();
    const palavras = prompt.split(/\s+/).filter(Boolean).map((p) => ({ p, ok: true }));
    const tr = criarCartao({ prompt, palavras, sementes: [a.semente], passos: a.passos, guidance: a.guidance, modelo: "geral", tam: 128 });
    tr.conv = garantirConversa(prompt).id;
    filaGeral = filaGeral.then(async () => {
      try {
        tr.tempo.textContent = t("carregandoModelo");
        await garantirGeral();
        tr.inicio = performance.now(); tr.tempo.textContent = t("gerando");
        await MiniGeral.gerar(prompt, { n: 4, passos: a.passos, cfg: a.guidance, semente: a.semente }, async (p, total, imgs, S, fim) => {
          tr.barra.style.width = (100 * p / total) + "%";
          tr.cels.forEach((c) => (c.pct.textContent = fim ? "" : Math.round(100 * p / total) + "%"));
          if (imgs) imgs.forEach((rgba, i) => {
            const c = tr.cels[i];
            if (c.canvas.width !== S) { c.canvas.width = c.canvas.height = S; tr.S = S; }
            c.ctx.putImageData(new ImageData(rgba, S, S), 0, 0);
          });
          if (fim) { tr.cels.forEach((c) => { c.pronta = true; c.el.classList.remove("gerando"); }); concluir(tr); }
          await new Promise((r) => setTimeout(r, 0));
        });
      } catch (e) {
        console.error(e); som("erro");
        tr.tempo.textContent = t("falhou"); tr.barra.parentElement.hidden = true;
        tr.botoes.forEach((b) => (b.disabled = false));
        estado(e.message || String(e), false);
      }
    });
  }
  function gerar(prompt, qual = modo) {
    mostrarVista("chat");
    qual === "geral" ? gerarGeral(prompt) : gerarFormas(prompt);
    rolarFim();
  }

  // ---------- prompts de exemplo e surpresa ----------
  const ASSUNTOS = ["a red fox", "an old lighthouse", "a wooden cabin", "a koi fish", "a vintage car", "a hot air balloon", "a sleeping cat", "a golden retriever",
    "a snowy owl", "a sailboat", "a castle", "a bowl of ramen", "a cup of coffee", "a field of sunflowers", "a giant whale", "a tiny robot", "a horse",
    "a waterfall", "a mountain lake", "a lonely tree", "a city street", "a market stall", "a train station", "a desert canyon", "a cherry blossom tree",
    "a bicycle", "a stone bridge", "a lighthouse keeper", "a jellyfish", "a glass greenhouse", "a pirate ship", "a mushroom house", "a library",
    "a parrot", "a red umbrella", "a tropical beach", "a volcano", "an astronaut", "a bakery window", "a teapot", "a deer in the forest", "a windmill"];
  const CENAS = ["at sunset", "at night under the stars", "in the snow", "in the rain", "in golden hour light", "on a foggy morning", "in a misty forest",
    "by the sea", "in autumn", "in spring", "under the northern lights", "on a summer afternoon", "in the mountains", "in a quiet village", "at dawn"];
  const ESTILOS = ["", "", "", ", oil painting", ", watercolor", ", photograph", ", vintage postcard", ", soft light", ", wide shot", ", close up"];
  const EXTRA = ["um gato dormindo no sofá", "uma praia com coqueiros ao pôr do sol", "uma casa de madeira na floresta", "um campo de flores amarelas",
    "um barco no lago ao amanhecer", "uma rua da cidade à noite", "um prato de frutas tropicais", "montanhas cobertas de neve", "um farol na tempestade",
    "um cachorro correndo na grama", "uma xícara de café na mesa", "um balão de ar quente no céu", "a lighthouse in a storm", "a dog running on the grass",
    "mountains covered in snow", "a bowl of fruit on a table", "a red car on a city street", "children playing in a park", "a boat on the lake",
    "a plate of pasta", "a forest with a small river", "a city skyline at night", "a portrait of a smiling woman", "a cow in a green pasture"];
  function surpresa() {
    if (modo === "formas" && cfg) {
      const g = cfg.grupos;
      return `um ${sorteia(g.formas)} ${sorteia(g.cores)} ${sorteia(g.tamanhos)} ${sorteia(g.posicoes)}`;
    }
    if (Math.random() < 0.3) return sorteia(EXTRA);
    return `${sorteia(ASSUNTOS)} ${sorteia(CENAS)}${sorteia(ESTILOS)}`;
  }
  function montarSugestoes() {
    const box = $("sugestoes"); if (!box) return; box.innerHTML = "";
    const usados = new Set();
    for (let i = 0; i < 4; i++) {
      let p = surpresa(), k = 0; while (usados.has(p) && k++ < 10) p = surpresa(); usados.add(p);
      const b = document.createElement("button"); b.type = "button"; b.className = "sug spot";
      b.style.setProperty("--i", i);
      b.innerHTML = `<span class="t">${esc(p)}</span>${ICONE.seta}`;
      b.onclick = () => { som("clique"); $("prompt").value = p; autoAltura(); $("prompt").focus(); };
      b.onmouseenter = () => som("hover");
      box.appendChild(b);
    }
  }

  // ---------- modelos, menu e hub ----------
  const MODELOS = [
    { id: "geral", nome: "Starry General", ver: "0.2", tag: "preview", desc: { en: "Any prompt, 128 px, on your GPU", pt: "Qualquer prompt, 128 px, na sua GPU" },
      params: "120M", res: "128 × 128", roda: "WebGPU", arq: "Diffusion Transformer, rectified flow", dados: "CC3M, ~940k photos" },
    { id: "formas", nome: "Starry Shapes", ver: "0.1", tag: "stable", desc: { en: "Shapes and colors, 32 px, any CPU", pt: "Formas e cores, 32 px, qualquer CPU" },
      params: "2.7M", res: "32 × 32", roda: "CPU workers", arq: "Diffusion Transformer", dados: "Synthetic shapes" },
    { id: "geral03", nome: "Starry General", ver: "0.3", tag: "soon", desc: { en: "Cleaner data and detailed captions", pt: "Dados limpos e legendas detalhadas" },
      params: "120M", res: "128 × 128", roda: "WebGPU", arq: "Diffusion Transformer", dados: "CC3M filtered, Florence 2 captions", futuro: true },
    { id: "geral256", nome: "Starry General", ver: "256", tag: "soon", desc: { en: "Fine tuned at 256 px", pt: "Ajuste fino em 256 px" },
      params: "120M", res: "256 × 256", roda: "WebGPU", arq: "Diffusion Transformer", dados: "CC3M filtered", futuro: true },
  ];
  function desenharMenuModelo() {
    const m = MODELOS.find((x) => x.id === modo);
    $("bt-modelo-nome").textContent = m ? `${m.nome} ${m.ver}` : "Starry";
    const box = $("menu-modelo"); box.innerHTML = `<div class="menu-tit">${esc(t("escolherModelo"))}</div>`;
    for (const x of MODELOS) {
      const indisponivel = x.futuro || (x.id === "geral" && !GERAL_REPO);
      const b = document.createElement("button"); b.type = "button";
      b.className = "opcao" + (x.id === modo ? " on" : "") + (indisponivel ? " off" : "");
      b.innerHTML = `<span class="op-txt"><b>${x.nome} <em>${x.ver}</em></b><small>${esc(x.desc[aj.lingua] || x.desc.en)}</small></span>
        ${x.futuro ? `<span class="selo">${esc(t("embreve"))}</span>` : x.id === modo ? ICONE.check : ""}`;
      if (!indisponivel) b.onclick = () => { mudarModo(x.id); fecharMenus(); };
      box.appendChild(b);
    }
    const h = document.createElement("button"); h.type = "button"; h.className = "opcao rodape";
    h.innerHTML = `${ICONE.grade}<span>${esc(t("hub"))}</span>${ICONE.seta}`;
    h.onclick = () => { fecharMenus(); mostrarVista("hub"); };
    box.appendChild(h);
  }
  function desenharHub() {
    const box = $("hub-grade"); if (!box) return; box.innerHTML = "";
    const pct = metaGeral?.vistas ? Math.min(100, 100 * metaGeral.vistas / 15e6) : null;
    for (const x of MODELOS) {
      const card = document.createElement("article");
      card.className = "modelo-card spot" + (x.futuro ? " futuro" : "") + (x.id === modo ? " on" : "");
      const estadoTxt = x.futuro ? t("planejado") : x.id === "geral" ? t("treinando") : t("estavel");
      const prog = x.id === "geral" && pct !== null ? `<div class="mc-prog"><div class="mc-prog-cab"><span>${esc(t("treino"))}</span><b>${pct.toFixed(0)}%</b></div>
        <div class="trilho"><i style="width:${pct.toFixed(1)}%"></i></div><small>${esc(t("passoTreino"))} ${metaGeral.passo.toLocaleString("en-US")}, ${(metaGeral.vistas / 1e6).toFixed(2)}M ${esc(t("imagens"))}</small></div>` : "";
      card.innerHTML = `
        <div class="mc-topo"><div class="mc-orbe ${x.id}"></div><span class="mc-estado ${x.futuro ? "plan" : x.id === "geral" ? "vivo" : "ok"}">${esc(estadoTxt)}</span></div>
        <h3>${x.nome} <em>${x.ver}</em></h3>
        <p>${esc(x.desc[aj.lingua] || x.desc.en)}</p>
        <dl>
          <div><dt>${esc(t("parametros"))}</dt><dd>${x.params}</dd></div>
          <div><dt>${esc(t("resolucao"))}</dt><dd>${x.res}</dd></div>
          <div><dt>${esc(t("roda"))}</dt><dd>${x.roda}</dd></div>
          <div><dt>${esc(t("arquitetura"))}</dt><dd>${x.arq}</dd></div>
          <div class="largo"><dt>${esc(t("dados"))}</dt><dd>${x.dados}</dd></div>
        </dl>
        ${prog}
        <button class="bt-modelo ${x.id === modo ? "em-uso" : ""}" ${x.futuro || (x.id === "geral" && !GERAL_REPO) ? "disabled" : ""}>
          ${x.futuro ? esc(t("embreve")) : x.id === modo ? ICONE.check + esc(t("emUso")) : esc(t("usar"))}</button>`;
      const bt = card.querySelector(".bt-modelo");
      if (!x.futuro) bt.onclick = () => { mudarModo(x.id); mostrarVista("chat"); $("prompt").focus(); };
      box.appendChild(card);
    }
  }
  function atualizarPlaceholder() {
    const p = $("prompt"); if (!p) return;
    if (escutando) return;
    p.placeholder = modo === "geral" ? t("ph") : t("phFormas");
  }
  function mudarModo(novo, mudarAj = true) {
    if (novo === "geral" && !GERAL_REPO) return;
    if (!["geral", "formas"].includes(novo)) return;
    modo = novo; if (mudarAj) { aj.modelo = modo; salvarAj(); }
    document.body.dataset.modelo = modo;
    $("bt-palavras").hidden = modo !== "formas"; if (modo !== "formas") $("vocab").hidden = true;
    atualizarPlaceholder(); montarSugestoes(); desenharMenuModelo(); desenharHub();
    $$(".cartao[data-modelo]").forEach((c) => c.classList.toggle("on", c.dataset.modelo === modo));
    som("clique");
  }

  // vocabulario do modelo de formas
  function montarVocab() {
    const nomes = { formas: "shapes", cores: "colors", tamanhos: "sizes", posicoes: "positions" };
    $("vocab").innerHTML = "";
    for (const [k, lista] of Object.entries(cfg.grupos)) {
      const div = document.createElement("div");
      div.innerHTML = `<span class="olho">${nomes[k] || k}</span><div class="chips"></div>`;
      for (const w of lista) {
        const b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = w;
        b.onclick = () => { som("clique"); const i = $("prompt"); i.value = (i.value.trim() + " " + w).trim(); i.focus(); };
        div.querySelector(".chips").appendChild(b);
      }
      $("vocab").appendChild(div);
    }
  }

  // ---------- vistas ----------
  let vistaAtual = "chat";
  function mostrarVista(v) {
    if (v === vistaAtual) return;
    vistaAtual = v;
    $$(".vista").forEach((el) => el.classList.toggle("on", el.id === "v-" + v));
    $$("[data-vista]").forEach((el) => el.classList.toggle("on", el.dataset.vista === v));
    document.body.dataset.vista = v;
    if (v === "galeria") desenharGaleria();
    if (v === "hub") desenharHub();
    som("abrir");
  }
  $$("[data-vista]").forEach((el) => el.onclick = () => { mostrarVista(el.dataset.vista); fecharLadoMovel(); if (el.dataset.vista === "chat") $("prompt").focus(); });

  async function desenharGaleria() {
    const box = $("galeria-grade"); box.innerHTML = "";
    const todos = [];
    for (const c of conversas) for (const j of c.jobs) todos.push({ c, j });
    todos.sort((a, b) => b.j.quando - a.j.quando);
    $("galeria-vazia").hidden = todos.length > 0;
    const itens = [];
    for (const { c, j } of todos.slice(0, 80)) {
      const imgs = await BANCO.pega(j.id).catch(() => null); if (!imgs) continue;
      imgs.forEach((src, i) => {
        const fig = document.createElement("figure"); fig.className = "g-item";
        fig.style.setProperty("--i", itens.length % 12);
        fig.innerHTML = `<img src="${src}" alt="" loading="lazy" style="image-rendering:${j.d.modelo === "geral" ? "auto" : "pixelated"}"><figcaption>${esc(j.d.prompt)}</figcaption>`;
        const idx = itens.length; itens.push({ src, d: j.d, conv: c.id });
        fig.onclick = () => abrirCaixa(itens, idx);
        box.appendChild(fig);
      });
    }
  }

  // ---------- caixa de ampliacao ----------
  let caixaItens = [], caixaIdx = 0;
  function abrirCaixa(itens, i) { caixaItens = itens; caixaIdx = i; mostrarCaixa(); $("caixa").hidden = false; requestAnimationFrame(() => $("caixa").classList.add("on")); som("abrir"); }
  function fecharCaixa() { $("caixa").classList.remove("on"); setTimeout(() => ($("caixa").hidden = true), 200); som("fechar"); }
  function mostrarCaixa() {
    const it = caixaItens[caixaIdx], gc = $("grande"), g = gc.getContext("2d");
    const nitido = it.d.modelo === "geral";
    gc.style.imageRendering = nitido ? "auto" : "pixelated";
    if (it.canvas) { gc.width = gc.height = it.canvas.width; g.drawImage(it.canvas, 0, 0); }
    else { const im = new Image(); im.onload = () => { gc.width = gc.height = im.width; g.drawImage(im, 0, 0); }; im.src = it.src; }
    $("caixa-txt").textContent = it.d.prompt;
    $("caixa-n").textContent = `${caixaIdx + 1} / ${caixaItens.length}`;
    $("variar").hidden = it.d.modelo !== "formas" && it.d.modelo !== "geral";
  }
  const passoCaixa = (k) => { caixaIdx = (caixaIdx + k + caixaItens.length) % caixaItens.length; mostrarCaixa(); som("hover"); };
  $("caixa-ant").onclick = () => passoCaixa(-1); $("caixa-prox").onclick = () => passoCaixa(1);
  $("fechar").onclick = fecharCaixa;
  $("caixa").onclick = (e) => { if (e.target === $("caixa")) fecharCaixa(); };
  $("baixar").onclick = () => {
    som("clique"); const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d"); g.imageSmoothingEnabled = caixaItens[caixaIdx].d.modelo === "geral";
    g.drawImage($("grande"), 0, 0, 512, 512);
    const a = document.createElement("a"); a.download = "starry " + caixaItens[caixaIdx].d.prompt.slice(0, 40) + ".png";
    a.href = c.toDataURL("image/png"); a.click();
  };
  $("copiar-prompt").onclick = () => { navigator.clipboard?.writeText(caixaItens[caixaIdx].d.prompt); aviso(t("copiado")); som("clique"); };
  $("usar-prompt").onclick = () => { $("prompt").value = caixaItens[caixaIdx].d.prompt; autoAltura(); fecharCaixa(); mostrarVista("chat"); $("prompt").focus(); };
  $("variar").onclick = () => {
    const it = caixaItens[caixaIdx]; fecharCaixa();
    if (it.d.modelo === "formas" && cfg) {
      if (modo !== "formas") mudarModo("formas");
      mostrarVista("chat");
      const src = $("grande"), c = document.createElement("canvas"); c.width = c.height = cfg.img;
      c.getContext("2d").drawImage(src, 0, 0, cfg.img, cfg.img);
      gerarFormas(it.d.prompt, c.getContext("2d").getImageData(0, 0, cfg.img, cfg.img).data); rolarFim();
    } else gerar(it.d.prompt, "geral");
  };

  // ---------- exportar grade de imagens ----------
  function baixarGrade(trs, titulo) {
    const T2 = 256, gap = 12, cols = 4, linhas = trs.length, topo = 70;
    const c = document.createElement("canvas"); c.width = cols * T2 + (cols + 1) * gap; c.height = topo + linhas * (T2 + gap) + gap;
    const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, c.width, c.height); gr.addColorStop(0, "#0b0817"); gr.addColorStop(1, "#16092a");
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#f4f0ff"; g.font = "600 26px Inter, system-ui, sans-serif"; g.fillText("Starry", gap + 4, 42);
    g.fillStyle = "#9a93b3"; g.font = "16px Inter, system-ui, sans-serif"; g.fillText(titulo.slice(0, 80), gap + 100, 42);
    trs.forEach((tr, l) => tr.cels.forEach((cel, i) => {
      g.imageSmoothingEnabled = tr.dados.modelo === "geral";
      g.drawImage(cel.canvas, gap + i * (T2 + gap), topo + l * (T2 + gap), T2, T2);
    }));
    const a = document.createElement("a"); a.download = "starry " + titulo.slice(0, 40) + ".png"; a.href = c.toDataURL("image/png"); a.click();
  }
  $("exportar-conv").onclick = () => {
    const trs = [...trabalhos.values()].filter((x) => x.cels.every((c) => c.pronta));
    if (trs.length) { som("clique"); baixarGrade(trs, convAtual()?.nome || "Starry"); }
  };

  // ---------- menus e ajustes ----------
  function fecharMenus() { $("menu-modelo").classList.remove("on"); $("bt-modelo").setAttribute("aria-expanded", "false"); }
  $("bt-modelo").onclick = (e) => {
    e.stopPropagation(); const ab = !$("menu-modelo").classList.contains("on");
    $("menu-modelo").classList.toggle("on", ab); $("bt-modelo").setAttribute("aria-expanded", String(ab)); som(ab ? "abrir" : "fechar");
  };
  $("menu-modelo").onclick = (e) => e.stopPropagation();
  document.addEventListener("click", fecharMenus);

  function abrirConfig(aba = "geral") {
    $("modal-config").hidden = false; requestAnimationFrame(() => $("modal-config").classList.add("on"));
    trocarAba(aba); atualizarUso(); som("abrir");
  }
  function fecharConfig() { $("modal-config").classList.remove("on"); setTimeout(() => ($("modal-config").hidden = true), 220); som("fechar"); }
  function trocarAba(aba) {
    $$(".aba").forEach((b) => b.classList.toggle("on", b.dataset.aba === aba));
    $$(".painel-aba").forEach((p) => p.classList.toggle("on", p.id === "aba-" + aba));
  }
  $$(".aba").forEach((b) => (b.onclick = () => { trocarAba(b.dataset.aba); som("clique"); }));
  $$("[data-abrir-config]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); abrirConfig(b.dataset.abrirConfig); fecharLadoMovel(); }));
  $("fechar-config").onclick = fecharConfig;
  $("modal-config").onclick = (e) => { if (e.target === $("modal-config")) fecharConfig(); };

  function ligarControles() {
    const seg = $$("#seg-lingua button");
    seg.forEach((b) => { b.classList.toggle("on", b.dataset.v === aj.lingua); b.onclick = () => { aj.lingua = b.dataset.v; salvarAj(); seg.forEach((x) => x.classList.toggle("on", x === b)); traduzir(); som("clique"); }; });
    const chave = (id, k, depois) => { const el = $(id); el.checked = !!aj[k]; el.onchange = () => { aj[k] = el.checked; salvarAj(); depois && depois(); som("clique"); }; };
    chave("sw-som", "som"); chave("sw-ceu", "ceu", () => CEU.ligar(aj.ceu)); chave("sw-mov", "movimento", () => document.body.classList.toggle("sem-mov", !aj.movimento));
    const faixa = (id, k, saida, fmt = (v) => v) => { const el = $(id); el.value = aj[k]; $(saida).textContent = fmt(aj[k]); el.oninput = () => { aj[k] = +el.value; $(saida).textContent = fmt(el.value); salvarAj(); }; };
    faixa("volume", "volume", "volume-v", (v) => Math.round(v * 100) + "%");
    faixa("passos", "passos", "passos-v"); faixa("guidance", "guidance", "guidance-v");
    $("semente").value = aj.semente; $("semente").oninput = () => { aj.semente = $("semente").value.replace(/\D/g, ""); $("semente").value = aj.semente; salvarAj(); };
    $("volume").onchange = () => som("clique");
    document.body.classList.toggle("sem-mov", !aj.movimento);
  }
  let limpando = false;
  $("limpar-tudo").onclick = async () => {
    if (!limpando) { limpando = true; $("limpar-tudo").textContent = t("limparConf"); $("limpar-tudo").classList.add("perigo"); setTimeout(() => { limpando = false; $("limpar-tudo").textContent = t("limpar"); $("limpar-tudo").classList.remove("perigo"); }, 3000); return; }
    limpando = false; conversas = []; salvarConversas(); await BANCO.limpa().catch(() => {});
    $("limpar-tudo").textContent = t("limpar"); $("limpar-tudo").classList.remove("perigo");
    novaConversa(); atualizarUso(); aviso(t("limpo")); som("fechar");
  };
  async function atualizarUso() {
    const nJobs = conversas.reduce((s, c) => s + c.jobs.length, 0);
    let txt = `${conversas.length} ${t("conversa")}${conversas.length === 1 ? "" : "s"}, ${nJobs * 4} ${t("imagens")}`;
    try { const e = await navigator.storage?.estimate?.(); if (e) txt += `, ${(e.usage / 1e6).toFixed(1)} MB`; } catch (e) {}
    $("uso").textContent = txt;
  }

  // ---------- barra lateral recolhivel ----------
  function aplicarLado() { document.body.dataset.lado = aj.lado; }
  $("recolher").onclick = () => { aj.lado = aj.lado === "aberto" ? "fechado" : "aberto"; salvarAj(); aplicarLado(); som("clique"); };
  $("menu").onclick = () => { document.body.classList.add("lado-movel"); som("abrir"); };
  const fecharLadoMovel = () => document.body.classList.remove("lado-movel");
  $("veu").onclick = fecharLadoMovel;
  $("novo").onclick = () => { novaConversa(); fecharLadoMovel(); som("clique"); };
  $("busca").oninput = () => { filtro = $("busca").value.trim().toLowerCase(); desenharConversas(); };

  // ---------- caixa de prompt ----------
  function autoAltura() { const p = $("prompt"); p.style.height = "auto"; p.style.height = Math.min(p.scrollHeight, 200) + "px"; }
  $("prompt").addEventListener("input", autoAltura);
  $("prompt").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!$("gerar").disabled) $("form").requestSubmit(); }
  });
  $("surpresa").onclick = () => { som("clique"); $("prompt").value = surpresa(); autoAltura(); $("prompt").focus(); };
  $("embaralhar").onclick = () => { som("clique"); montarSugestoes(); };
  $("bt-palavras").onclick = () => { som("clique"); $("vocab").hidden = !$("vocab").hidden; };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (escutando) pararVoz();
    const p = $("prompt").value.trim() || surpresa();
    som("enviar");
    $("gerar").classList.remove("disparo"); void $("gerar").offsetWidth; $("gerar").classList.add("disparo");
    gerar(p);
    $("prompt").value = ""; autoAltura();
  };
  $$(".cartao[data-modelo]").forEach((c) => (c.onclick = () => { mudarModo(c.dataset.modelo); $("prompt").focus(); }));

  // ---------- prompt por voz ----------
  const Reconhecer = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, escutando = false, textoBase = "";
  function pararVoz() { try { rec && rec.stop(); } catch (e) {} }
  if (!Reconhecer) { $("bt-voz").classList.add("indisponivel"); $("bt-voz").dataset.tTitle = "vozNao"; }
  $("bt-voz").onclick = () => {
    if (!Reconhecer) { aviso(t("vozNao")); som("erro"); return; }
    if (escutando) { pararVoz(); return; }
    rec = new Reconhecer(); rec.lang = aj.lingua === "pt" ? "pt-BR" : "en-US"; rec.interimResults = true; rec.continuous = false;
    textoBase = $("prompt").value.trim();
    rec.onstart = () => { escutando = true; document.body.classList.add("escutando"); $("prompt").placeholder = t("ouvindo"); som("voz"); };
    rec.onresult = (e) => {
      let txt = ""; for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
      $("prompt").value = (textoBase ? textoBase + " " : "") + txt.trim(); autoAltura();
    };
    rec.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") aviso(e.error); };
    rec.onend = () => { escutando = false; document.body.classList.remove("escutando"); atualizarPlaceholder(); $("prompt").focus(); };
    try { rec.start(); } catch (e) { aviso(String(e)); }
  };

  // ---------- teclado ----------
  document.addEventListener("keydown", (e) => {
    if (!$("caixa").hidden) {
      if (e.key === "Escape") fecharCaixa();
      if (e.key === "ArrowRight") passoCaixa(1);
      if (e.key === "ArrowLeft") passoCaixa(-1);
      return;
    }
    if (e.key === "Escape") { if (!$("modal-config").hidden) fecharConfig(); fecharMenus(); fecharLadoMovel(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); novaConversa(); }
    if ((e.ctrlKey || e.metaKey) && e.key === ",") { e.preventDefault(); abrirConfig(); }
  });

  // ---------- brilho que segue o mouse nos cartoes ----------
  document.addEventListener("pointermove", (e) => {
    const alvo = e.target.closest?.(".spot");
    if (alvo) { const r = alvo.getBoundingClientRect(); alvo.style.setProperty("--mx", e.clientX - r.left + "px"); alvo.style.setProperty("--my", e.clientY - r.top + "px"); }
    document.documentElement.style.setProperty("--cx", e.clientX + "px"); document.documentElement.style.setProperty("--cy", e.clientY + "px");
    CEU.mouse(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener("click", (e) => { if (e.target.closest("button, a, .opcao")) { /* o proprio botao ja toca o som */ } }, true);
  $$(".item, .novo, .pill, .cartao, .acao").forEach((b) => b.addEventListener("mouseenter", () => som("hover")));

  // ---------- ceu estrelado ----------
  const CEU = (() => {
    const cv = $("ceu"), g = cv.getContext("2d");
    let W = 0, H = 0, estrelas = [], cadentes = [], ligado = false, raf = 0, mx = 0, my = 0, alvoX = 0, alvoY = 0, prox = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    function medir() {
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(320, W * H / 5200));
      estrelas = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), r: Math.random() * 1.3 + 0.2,
        f: Math.random() * 6.28, v: 0.4 + Math.random() * 1.6, h: Math.random() < 0.15 ? 290 : Math.random() < 0.3 ? 220 : 0 }));
    }
    function quadro(ts) {
      raf = requestAnimationFrame(quadro);
      g.clearRect(0, 0, W, H);
      mx += (alvoX - mx) * 0.04; my += (alvoY - my) * 0.04;
      const s = ts / 1000;
      for (const e of estrelas) {
        const px = e.x + mx * (e.z * 14), py = e.y + my * (e.z * 14);
        const a = 0.25 + 0.75 * Math.abs(Math.sin(s * e.v * 0.6 + e.f)) * (0.4 + e.z * 0.6);
        g.globalAlpha = a; g.fillStyle = e.h ? `hsl(${e.h} 90% 85%)` : "#fff";
        g.beginPath(); g.arc(px, py, e.r * (0.6 + e.z * 0.7), 0, 6.283); g.fill();
        if (e.r > 1.3 && a > 0.8) { g.globalAlpha = a * 0.25; g.beginPath(); g.arc(px, py, e.r * 3.2, 0, 6.283); g.fill(); }
      }
      if (ts > prox) { prox = ts + 5000 + Math.random() * 9000; cadentes.push({ x: Math.random() * W * 0.8 + W * 0.2, y: Math.random() * H * 0.4, vida: 0 }); }
      cadentes = cadentes.filter((c) => c.vida < 1);
      for (const c of cadentes) {
        c.vida += 0.016; const x = c.x - c.vida * 520, y = c.y + c.vida * 260;
        const gr = g.createLinearGradient(x, y, x + 120, y - 60); gr.addColorStop(0, "rgba(255,230,255,.9)"); gr.addColorStop(1, "rgba(255,230,255,0)");
        g.globalAlpha = Math.sin(c.vida * Math.PI); g.strokeStyle = gr; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120, y - 60); g.stroke();
      }
      g.globalAlpha = 1;
    }
    function ligar(sim) {
      ligado = sim && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      cancelAnimationFrame(raf); cv.style.opacity = sim ? 1 : 0;
      if (ligado) raf = requestAnimationFrame(quadro); else if (sim) { quadro(0); cancelAnimationFrame(raf); }
    }
    addEventListener("resize", () => { medir(); if (!ligado && aj.ceu) { quadro(0); cancelAnimationFrame(raf); } });
    medir();
    return { ligar, mouse: (x, y) => { alvoX = (x / W - 0.5) * -2; alvoY = (y / H - 0.5) * -2; } };
  })();

  // ---------- icones ----------
  const ICONE = {
    lapis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
    lixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    refazer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 3.5v5h-5"/></svg>',
    baixar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    seta: '<svg class="seta-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg class="check-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    grade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  };

  // ---------- partida ----------
  async function iniciar() {
    aplicarLado(); ligarControles(); CEU.ligar(aj.ceu);
    await migrarAntigo();
    traduzir();
    if (GERAL_REPO) mudarModo(aj.modelo === "formas" ? "formas" : "geral", false); else mudarModo("formas", false);
    estado(t("carregando"));
    // progresso do treino, do mesmo repositorio que serve o modelo
    if (GERAL_REPO) fetch(`https://huggingface.co/${GERAL_REPO}/resolve/main/web/meta.json?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json()).then((m) => { if (!m.vistas) return; metaGeral = metaGeral || m;
        const pct = Math.min(100, 100 * m.vistas / 15e6);
        $("treino-barra").style.width = pct.toFixed(1) + "%"; $("treino-pct").textContent = pct.toFixed(0) + "%";
        $("treino-passo").textContent = `${t("passoTreino")} ${m.passo.toLocaleString("en-US")}`; desenharHub(); }).catch(() => {});
    try {
      const [rc, rp] = await Promise.all([fetch("modelo.json"), fetch("pesos.b64.txt")]);
      cfg = await rc.json();
      const b64 = await rp.text();
      const fonte = $("fonte-trabalhador").textContent;
      const url = URL.createObjectURL(new Blob([fonte], { type: "text/javascript" }));
      tokenizador = { stoi: Object.fromEntries(cfg.vocab.map((p, i) => [p, i])), sem: Object.fromEntries(cfg.vocab.map((p, i) => [tira(p), i])) };
      montarVocab(); montarSugestoes();
      const bin = atob(b64.trim()), u16 = new Uint16Array(bin.length >> 1);
      for (let i = 0; i < u16.length; i++) u16[i] = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8);
      const pesos = f16ParaF32(u16);
      for (let k = 0; k < NUC; k++) {
        const w = new Worker(url); w.onmessage = (e) => aoMensagem(w, e);
        w.postMessage({ tipo: "iniciar", cfg, pesos: pesos.slice() });
      }
      $("nucleos").textContent = `${NUC} ${t("nucleos")}`;
      $("prompt").disabled = false; $("gerar").disabled = false;
      estado("", false);
      const ultima = [...conversas].sort((a, b) => b.atual - a.atual)[0];
      if (ultima && location.hash !== "#novo") abrirConversa(ultima.id); else novaConversa();
    } catch (e) {
      estado(t("naoCarregou"), false); console.error(e);
    }
  }
  function f16ParaF32(u16) {
    const out = new Float32Array(u16.length);
    for (let i = 0; i < u16.length; i++) {
      const h = u16[i], s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 0x1f, f = h & 0x3ff;
      out[i] = e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? (f ? NaN : s * Infinity) : s * Math.pow(2, e - 15) * (1 + f / 1024);
    }
    return out;
  }
  iniciar();
})();
