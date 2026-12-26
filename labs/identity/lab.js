// Laboratório de identidade: conteúdo, elenco, estado e gesto iguais para todas as tentativas.
// Cada arquivo de skins/ chama Lab.skin({ id, nome, ideia, cores, fontes, css, html, item, ficha, depois }).
const Lab = (() => {
  const TIERS = [
    { l: 'S', n: 'Obra-prima' }, { l: 'A', n: 'Muito bom' }, { l: 'B', n: 'Dá pro gasto' },
    { l: 'C', n: 'Só com fome' }, { l: 'D', n: 'Nem de graça' }, { l: '', n: 'Banco' },
  ]
  const BANCO = 5

  // face: centro e escala. topo: onde senta a coroa. pe: base das pernas. braco: [x esq, x dir, y].
  const ITENS = {
    coxinha: { nome: 'Coxinha', nota: '9,8', onde: 'Padaria da esquina', obs: 'De frango com requeijão. As outras são só parentes.', face: [50, 62, 1], topo: [50, 12], pe: 88, braco: [19, 81, 66],
      d: `<path d="M50 8c4 15 33 31 33 56 0 17-14 26-33 26S17 81 17 64C17 39 46 23 50 8z" fill="var(--a)"/><path class="sh" d="M56 23c10 12 27 24 27 41 0 17-14 26-33 26-6 0-11-1-16-3 26 1 37-10 37-26 0-14-8-25-15-38z" fill="var(--b)"/><path class="ct" d="M50 8c4 15 33 31 33 56 0 17-14 26-33 26S17 81 17 64C17 39 46 23 50 8z" fill="none"/><path class="nt" d="M34 44l2-4M43 33l1-4M29 74l2-3M66 40l2 4"/>` },
    queijo: { nome: 'Pão de queijo', nota: '9,1', onde: 'Casa da vó', obs: 'Tem de queimar a mão um pouco. Frio, cai duas tiers.', face: [50, 55, 1], topo: [50, 21], pe: 86, braco: [12, 88, 58],
      d: `<path d="M50 17c24 0 39 14 39 35S73 88 50 88 11 73 11 52s15-35 39-35z" fill="var(--a)"/><path class="sh" d="M72 24c11 6 17 16 17 28 0 21-16 36-39 36-9 0-17-2-23-6 32 4 50-10 50-32 0-10-2-19-5-26z" fill="var(--b)"/><path class="ct" d="M50 17c24 0 39 14 39 35S73 88 50 88 11 73 11 52s15-35 39-35z" fill="none"/><path class="nt" d="M28 34c4-4 9-6 14-7M24 68l3 3M64 31l4 2"/>` },
    brigadeiro: { nome: 'Brigadeiro', nota: '9,7', onde: 'Festa de cinco anos', obs: 'Roubado da mesa antes do parabéns. É a única forma correta.', face: [50, 41, .95], topo: [50, 15], pe: 88, braco: [21, 79, 50],
      d: `<circle cx="50" cy="42" r="31" fill="var(--a)"/><path class="nt" stroke="var(--c)" style="stroke:var(--c)" d="M33 24l5-3M61 18l5 3M71 33l3 4M27 36l1 5M48 16h4M73 50l-2 4"/><path d="M15 57l10 33h50l10-33c-5 6-11 1-17 5s-12 1-18 5-12-1-18-5-12 1-17-5z" fill="var(--b)"/><path class="nt" d="M34 72l3 13M50 74v12M66 72l-3 13"/>` },
    pastel: { nome: 'Pastel de feira', nota: '8,6', onde: 'Barraca do fim da rua', obs: 'De carne, com caldo de cana do lado. O vento dentro conta ponto.', face: [50, 52, 1], topo: [50, 30], pe: 78, braco: [9, 91, 56],
      d: `<path d="M8 33c0-5 3-8 8-8 22 3 46 3 68 0 5 0 8 3 8 8-2 13-2 27 0 40 0 5-3 8-8 8-22-3-46-3-68 0-5 0-8-3-8-8 2-13 2-27 0-40z" fill="var(--a)"/><path class="sh" d="M84 25c5 0 8 3 8 8-2 13-2 27 0 40 0 5-3 8-8 8-22-3-46-3-68 0-4 0-6-2-7-4 24-6 48-1 70-6 5-10 3-32 5-46z" fill="var(--b)"/><path class="ct" d="M8 33c0-5 3-8 8-8 22 3 46 3 68 0 5 0 8 3 8 8-2 13-2 27 0 40 0 5-3 8-8 8-22-3-46-3-68 0-5 0-8-3-8-8 2-13 2-27 0-40z" fill="none"/><path class="nt" d="M17 34v38M83 34v38" stroke-dasharray="1 6"/>` },
    acai: { nome: 'Açaí', nota: '7,9', onde: 'Quiosque da praia', obs: 'Com banana e granola. Leite condensado já é outra lista.', face: [50, 69, .92], topo: [50, 24], pe: 88, braco: [14, 86, 62],
      d: `<path d="M14 50c0-17 15-29 36-29s36 12 36 29z" fill="var(--b)"/><circle cx="35" cy="36" r="8" fill="var(--c)"/><circle cx="52" cy="29" r="8" fill="var(--c)"/><path class="nt" stroke="var(--c)" style="stroke:var(--c)" d="M65 36l4 2M71 43l3-1M60 42l4 1"/><path d="M9 49h82c0 25-16 41-41 41S9 74 9 49z" fill="var(--a)"/><path class="sh" d="M91 49c0 25-16 41-41 41-7 0-13-1-18-4 28 1 43-14 45-37z" fill="#0002"/><path class="ct" d="M9 49h82c0 25-16 41-41 41S9 74 9 49z" fill="none"/>` },
    guarana: { nome: 'Guaraná', nota: '8,2', onde: 'Fundo do isopor', obs: 'Na lata e estupidamente gelado. Na garrafa grande perde o gás e um ponto.', face: [50, 60, .9], topo: [50, 12], pe: 88, braco: [27, 73, 58],
      d: `<path d="M26 19l8-10h32l8 10v61l-8 10H34l-8-10z" fill="var(--a)"/><path d="M26 19l8-10h32l8 10z" fill="var(--c)"/><path class="sh" d="M66 19h8v61l-8 10h-8c6-14 8-44 8-71z" fill="#0003"/><path class="ct" d="M26 19h48M26 19l8-10h32l8 10v61l-8 10H34l-8-10z" fill="none"/><circle cx="50" cy="34" r="8" fill="var(--b)"/><circle cx="50" cy="34" r="2.600" fill="#fff" stroke="none"/><path class="nt" d="M26 80h48"/>` },
    picole: { nome: 'Picolé', nota: '7,1', onde: 'Carrinho que passa às três', obs: 'De fruta. Derrete antes da metade, e isso é parte do charme.', face: [50, 46, .95], topo: [50, 12], pe: 76, braco: [25, 75, 50],
      d: `<path d="M43 72h14v18a7 7 0 0 1-14 0z" fill="var(--c)"/><path d="M24 36a26 26 0 0 1 52 0v40H24z" fill="var(--a)"/><path d="M24 60c7 7 12-3 19 2s11 5 17-1 11 2 16-1v16H24z" fill="var(--b)"/><path class="sh" d="M62 13c9 4 14 13 14 23v40H64c4-18 4-44-2-63z" fill="#0002"/><path class="ct" d="M24 36a26 26 0 0 1 52 0v40H24z" fill="none"/><path class="nt" d="M35 25v9"/>` },
    churros: { nome: 'Churros', nota: '8,0', onde: 'Porta da escola', obs: 'Doce de leite até a ponta. Se acabar no meio, processo.', face: [50, 60, .85], topo: [50, 11], pe: 88, braco: [30, 70, 62],
      d: `<path d="M29 24c0-20 42-20 42 0v52c0 18-42 18-42 0z" fill="var(--a)"/><path class="nt" d="M39 40v44M61 40v44" opacity=".45"/><path class="sh" d="M62 12c6 3 9 7 9 12v52c0 11-13 15-25 13 20-6 20-46 16-77z" fill="#0002"/><path class="ct" d="M29 24c0-20 42-20 42 0v52c0 18-42 18-42 0z" fill="none"/><path d="M26 25c0-24 48-24 48 0 0 6-4 8-7 7s-3 8-7 8-4-8-8-8-4 14-9 13-3-12-7-12-10-1-10-8z" fill="var(--b)"/>` },
    pudim: { nome: 'Pudim', nota: '9,0', onde: 'Almoço de domingo', obs: 'Liso. Quem gosta de furinho pode abrir a própria lista.', face: [50, 60, 1], topo: [50, 28], pe: 88, braco: [20, 80, 62],
      d: `<path d="M5 79h90c0 7-7 11-14 11H19c-7 0-14-4-14-11z" fill="var(--c)"/><path d="M30 30h40l14 50H16z" fill="var(--a)"/><path class="sh" d="M62 30h8l14 50H68c0-18-2-34-6-50z" fill="#0002"/><path class="ct" d="M30 30h40l14 50H16z" fill="none"/><path d="M30 30c0-7 40-7 40 0l4 14c-4 5-7-1-10 2s-4 10-9 3-8 0-12-1-6 4-9 0-5 1-8-3z" fill="var(--b)"/>` },
    tapioca: { nome: 'Tapioca', nota: '6,4', onde: 'Beira-mar de manhã', obs: 'De coco com queijo. Boa, mas acaba e a fome continua.', face: [50, 52, 1], topo: [50, 24], pe: 74, braco: [9, 91, 58],
      d: `<path d="M12 62c4 14 12 8 18 13s13 1 20 4 13-5 20-2 14-3 18-15z" fill="var(--b)"/><path d="M6 63a44 44 0 0 1 88 0c0 5-3 7-7 7H13c-4 0-7-2-7-7z" fill="var(--a)"/><path class="sh" d="M74 26c12 8 20 21 20 37 0 5-3 7-7 7H68c10-12 11-30 6-44z" fill="var(--c)"/><path class="ct" d="M6 63a44 44 0 0 1 88 0c0 5-3 7-7 7H13c-4 0-7-2-7-7z" fill="none"/><path class="nt" d="M30 36l3-2M44 28h4M22 52l2-3M64 30l3 1"/>` },
    cana: { nome: 'Caldo de cana', nota: '7,6', onde: 'Do lado do pastel', obs: 'Com limão. Sozinho é nota seis, com pastel sobe um e meio.', face: [50, 64, .95], topo: [44, 32], pe: 88, braco: [27, 73, 60],
      d: `<path d="M58 34l9-30 12 4" fill="none" style="stroke:var(--c);stroke-width:6"/><path d="M22 28h56l-8 62H30z" fill="var(--b)"/><path d="M24 42h52l-6 48H30z" fill="var(--a)"/><path class="sh" d="M66 42h10l-6 48H58c5-14 8-32 8-48z" fill="#0002"/><path class="ct" d="M24 42h52l-6 48H30z" fill="none"/><path d="M31 47l9-2 2 9-9 2z" fill="var(--b)"/>` },
    pacoca: { nome: 'Paçoca', nota: '5,9', onde: 'Balcão da farmácia', obs: 'Esfarela na camisa e some. Injustiçada, dizem os fãs.', face: [50, 60, 1], topo: [50, 24], pe: 86, braco: [18, 82, 60],
      d: `<path d="M17 27v48c0 9 15 15 33 15s33-6 33-15V27z" fill="var(--a)"/><path class="sh" d="M68 27h15v48c0 9-15 15-33 15h-6c18-3 25-20 24-63z" fill="var(--c)"/><path class="ct" d="M17 27v48c0 9 15 15 33 15s33-6 33-15V27z" fill="none"/><ellipse cx="50" cy="27" rx="33" ry="13" fill="var(--b)"/><path class="nt" d="M40 25h3M55 29h3M52 22h2M26 74l2 2M36 82h2"/>` },
  }

  const olhos = '<g fill="var(--f)" stroke="none"><ellipse cx="-10" cy="-3" rx="3" ry="4"/><ellipse cx="10" cy="-3" rx="3" ry="4"/></g>'
  const ROSTO = {
    0: `<path d="M-19-9h17v5a7.500 7.500 0 0 1-15 1zM2-9h17l-2 6a7.500 7.500 0 0 1-15-1zM-3-7h6" fill="#17120f" stroke="var(--f)" stroke-width="2"/><path d="M-14-6l-1 4M7-6l-1 4" stroke="#fff" stroke-width="2"/><path d="M-6 9c4 4 10 3 13-2"/>`,
    1: `${olhos}<path d="M-8 5c2 9 14 9 16 0z" fill="#b3261e"/><g fill="#ff5a4d" opacity=".55" stroke="none"><ellipse cx="-19" cy="5" rx="5" ry="3"/><ellipse cx="19" cy="5" rx="5" ry="3"/></g>`,
    2: `${olhos}<path d="M-15-8h9M6-8h9M-6 9h12"/>`,
    3: `${olhos}<path d="M-16-9l8-5M16-9l-8-5M-8 10c2-4 4-4 5 0s4 3 5 0 3-3 5 0"/><path d="M24-16c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z" fill="#9adcf7" stroke-width="2"/>`,
    4: `<path d="M-10 1v15M10 1v15" stroke="#58bdf0" stroke-width="6"/><path d="M-15-2c2 4 8 4 10 0M5-2c2 4 8 4 10 0"/><path d="M-6 12c1-7 11-7 12 0z" fill="#b3261e"/>`,
    5: `<g stroke-width="2"><circle cx="-10" cy="-3" r="6.500" fill="#fff"/><circle cx="10" cy="-3" r="6.500" fill="#fff"/></g><g fill="#17120f" stroke="none"><circle cx="-9" cy="-6" r="3"/><circle cx="11" cy="-6" r="3"/></g><path d="M-3 10h6"/>`,
    6: `<g stroke-width="2"><circle cx="-10" cy="-4" r="8" fill="#fff"/><circle cx="10" cy="-4" r="8" fill="#fff"/></g><g fill="#17120f" stroke="none"><circle cx="-10" cy="-4" r="2.400"/><circle cx="10" cy="-4" r="2.400"/></g><ellipse cx="0" cy="12" rx="4" ry="5" fill="#b3261e"/>`,
  }

  // humor: 0 a 4 é a tier, 5 é o banco, 6 é na mão
  function art(id, humor = 1, pernas = false) {
    const o = ITENS[id], [x, y, k] = o.face, [e, d, b] = o.braco
    const m = humor === 0 ? -13 : humor === 6 ? -15 : 9
    const membros = pernas ? `<ellipse class="som" cx="50" cy="104" rx="36" ry="5"/><g class="mb" fill="none"><path d="M40 ${o.pe - 6}V104h-8M60 ${o.pe - 6}V104h8"/><path d="M${e + 4} ${b}l-12 ${m}M${d - 4} ${b}l12 ${m}"/></g>` : ''
    const coroa = humor === 0 ? `<path class="coroa" transform="translate(${o.topo})" d="M-17 3l-4-20 11 8L0-24l10 15 11-8-4 20z" fill="#ffc928"/>` : ''
    return `<svg class="art a-${id}" viewBox="0 0 100 ${pernas ? 106 : 92}" aria-hidden="true"><g stroke="var(--ln)" stroke-width="var(--lw)" stroke-linecap="round" stroke-linejoin="round">${membros}${o.d}<g class="face" stroke="var(--f)" fill="none" transform="translate(${x} ${y}) scale(${k})">${ROSTO[humor]}</g>${coroa}</g></svg>`
  }

  const inicio = () => [['coxinha', 'brigadeiro'], ['pudim', 'queijo', 'pastel'], ['acai', 'churros'], ['tapioca'], ['pacoca'], ['guarana', 'picole', 'cana']]
  const guarda = (() => { try { return JSON.parse(localStorage.getItem('tierit-lab')) || {} } catch { return {} } })()
  const valida = l => Array.isArray(l) && l.length === 6 && l.flat().sort().join() === Object.keys(ITENS).sort().join()
  let listas = valida(guarda.listas) ? guarda.listas : inicio()
  let favs = Array.isArray(guarda.favs) ? guarda.favs : []
  let mao = null, atual = 'coxinha', pele = null
  const peles = []
  const $ = id => document.getElementById(id)
  const salvar = () => { try { localStorage.setItem('tierit-lab', JSON.stringify({ listas, favs, pele: pele?.id })) } catch {} }
  const tierDe = id => listas.findIndex(l => l.includes(id))
  const humorDe = (id, t = tierDe(id)) => (mao === id ? 6 : t)

  // Peças prontas para as tentativas
  const slot = (t, extra = '') => `<div class="slot" data-slot="${t}" ${extra}></div>`
  const bt = (a, texto, cls = '') => `<button type="button" class="bt ${cls}" data-a="${a}">${texto}</button>`
  const fotos = id => `<div class="fotos">${[1, 6, 0].map(h => `<span>${art(id, h)}</span>`).join('')}</div>`
  const dados = id => { const o = ITENS[id], t = tierDe(id); return `<dl><div><dt>Nota</dt><dd>${o.nota}</dd></div><div><dt>Tier</dt><dd>${TIERS[t].l || 'Banco'}</dd></div><div><dt>Onde</dt><dd>${o.onde}</dd></div></dl>` }
  const ficha = id => `${fotos(id)}<h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${dados(id)}`
  const item = (id, t) => `${art(id, humorDe(id, t), !!pele.pernas)}<b>${ITENS[id].nome}</b>`

  function preencher() {
    const app = $('app')
    app.querySelectorAll('[data-slot]').forEach(el => {
      const t = +el.dataset.slot
      el.innerHTML = listas[t].map((id, n) => `<button type="button" class="it${mao === id ? ' mao' : ''}" data-i="${id}" aria-pressed="${mao === id}" style="--n:${n}">${(pele.item || item)(id, t, n)}</button>`).join('') + (pele.resto?.(t, listas[t].length) ?? '')
      el.classList.toggle('vazio', !listas[t].length)
    })
    app.querySelectorAll('[data-ficha]').forEach(el => { el.innerHTML = (pele.ficha || ficha)(atual) })
    app.classList.toggle('levando', !!mao)
    pele.depois?.(app)
    const d = $('dica')
    d.hidden = !mao
    if (mao) d.firstElementChild.textContent = `${ITENS[mao].nome} na mão. Toque numa tier.`
  }

  // Redesenha e faz cada item andar do lugar antigo até o novo
  function mover(muda, solto) {
    const app = $('app'), antes = new Map()
    app.querySelectorAll('[data-i]').forEach(el => antes.set(el.dataset.i, el.getBoundingClientRect()))
    if (solto) antes.set(solto.id, solto.caixa)
    const foco = document.activeElement?.dataset?.i
    muda()
    preencher()
    if (foco) app.querySelector(`[data-i="${foco}"]`)?.focus({ preventScroll: true })
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
    app.querySelectorAll('[data-i]').forEach(el => {
      const a = antes.get(el.dataset.i), b = el.getBoundingClientRect()
      if (!a) return
      const x = a.x - b.x, y = a.y - b.y
      if (Math.abs(x) + Math.abs(y) > 2) el.animate({ translate: [`${x}px ${y}px`, '0 0'] }, { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' })
    })
  }
  const colocar = (id, t, solto) => mover(() => { listas = listas.map(l => l.filter(i => i !== id)); listas[t].push(id); mao = null; atual = id; salvar() }, solto)
  const pegar = id => mover(() => { mao = mao === id ? null : id; atual = id })

  const recado = { nova: 'No site, começa uma lista em branco.', abrir: 'No site, abre um arquivo .tierlist.', baixar: 'No site, baixa o arquivo .tierlist.', imagem: 'No site, baixa a imagem do quadro.' }
  let some
  function avisar(texto) {
    const d = $('dica')
    d.hidden = false; d.firstElementChild.textContent = texto; $('verficha').hidden = true
    clearTimeout(some); some = setTimeout(() => { $('verficha').hidden = false; preencherDica() }, 2600)
  }
  const preencherDica = () => { $('dica').hidden = !mao; if (mao) $('dica').firstElementChild.textContent = `${ITENS[mao].nome} na mão. Toque numa tier.` }

  function gestos() {
    const app = $('app')
    let g = null, pular = false
    app.addEventListener('click', e => {
      if (pular) { pular = false; return }
      const acao = e.target.closest('[data-a]')
      if (acao) return avisar(recado[acao.dataset.a])
      const it = e.target.closest('[data-i]'), alvo = e.target.closest('[data-t]')
      if (it && !(mao && mao !== it.dataset.i && alvo && +alvo.dataset.t !== tierDe(mao))) return pegar(it.dataset.i)
      if (mao && alvo) colocar(mao, +alvo.dataset.t)
    })
    app.addEventListener('pointerdown', e => {
      const el = e.target.closest('[data-i]')
      if (!el || e.button) return
      g = { el, id: el.dataset.i, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, on: false, toque: e.pointerType === 'touch' }
      if (g.toque) { const q = g; q.espera = setTimeout(() => { if (g === q) erguer() }, 260) }
    })
    // O desenho segue o dedo fora do quadro, para nenhuma moldura cortar
    const erguer = () => {
      const de = g.el.querySelector('.art,canvas') || g.el.querySelector('b'), r = de.getBoundingClientRect(), copia = de.cloneNode(true)
      if (copia.getContext) copia.getContext('2d').drawImage(de, 0, 0)
      if (de.localName === 'b') { const c = getComputedStyle(de); copia.style.cssText = `font:${c.font};letter-spacing:${c.letterSpacing};font-variation-settings:${c.fontVariationSettings};white-space:nowrap;background:#fff;color:#000;padding:4px 12px;display:inline-block` }
      g.on = true; g.w = r.width; g.h = r.height; g.f = document.createElement('div')
      g.f.className = 'fantasma'; g.f.style.width = `${r.width}px`; g.f.append(copia); app.append(g.f)
      g.el.classList.add('drag'); atual = g.id; app.classList.add('levando'); navigator.vibrate?.(8)
      g.rola = setInterval(beirada, 16); seguir()
    }
    const alvoEm = () => document.elementFromPoint(g.px, g.py)?.closest('[data-t]')
    const seguir = () => {
      g.f.style.translate = `${g.px - g.w / 2}px ${g.py - g.h * .75}px`
      app.querySelectorAll('.alvo').forEach(a => a.classList.remove('alvo'))
      alvoEm()?.classList.add('alvo')
    }
    const beirada = () => {
      const v = g.py < 80 ? -11 : g.py > innerHeight - 90 ? 11 : 0
      if (v) scrollBy({ top: v, behavior: 'instant' })
      const s = document.elementFromPoint(g.px, g.py)?.closest('.salas'), h = g.px < 44 ? -12 : g.px > innerWidth - 44 ? 12 : 0
      if (s && h) s.scrollBy({ left: h, behavior: 'instant' })
      if (v || (s && h)) seguir()
    }
    const fim = () => { clearTimeout(g?.espera); clearInterval(g?.rola); g?.f?.remove(); g?.el.classList.remove('drag'); g = null; app.classList.toggle('levando', !!mao) }
    addEventListener('pointermove', e => {
      if (!g) return
      const x = e.clientX - g.x, y = e.clientY - g.y
      g.px = e.clientX; g.py = e.clientY
      if (!g.on) {
        if (Math.hypot(x, y) < 7) return
        if (g.toque) return fim()
        erguer()
      }
      seguir()
    })
    addEventListener('pointerup', e => {
      if (!g?.on) return fim()
      const id = g.id, caixa = g.f.getBoundingClientRect(), alvo = alvoEm()
      app.querySelectorAll('.alvo').forEach(a => a.classList.remove('alvo'))
      pular = true; setTimeout(() => { pular = false }, 60)
      fim()
      if (alvo && +alvo.dataset.t !== tierDe(id)) colocar(id, +alvo.dataset.t, { id, caixa }); else mover(() => { mao = null }, { id, caixa })
    })
    addEventListener('pointercancel', fim)
    document.addEventListener('touchmove', e => { if (g?.on) e.preventDefault() }, { passive: false })
    app.addEventListener('contextmenu', e => { if (e.target.closest('[data-i]')) e.preventDefault() })
  }

  const carregarFonte = p => {
    if (!p.fontes || document.querySelector(`link[data-f="${p.id}"]`)) return
    const l = document.createElement('link')
    l.rel = 'stylesheet'; l.dataset.f = p.id; l.href = `https://fonts.googleapis.com/css2?${p.fontes}&display=swap`
    document.head.append(l)
  }
  const irPara = n => { location.hash = peles[(n + peles.length) % peles.length].id }
  const indice = () => peles.indexOf(pele)

  function vestir() {
    const id = location.hash.slice(1)
    const nova = peles.find(p => p.id === id) || peles.find(p => p.id === guarda.pele) || peles[0]
    if (nova === pele) return
    pele = nova; mao = null
    carregarFonte(pele)
    $('skin').textContent = pele.css
    $('app').className = `s-${pele.id}`
    $('app').innerHTML = pele.html()
    preencher()
    scrollTo({ top: 0, behavior: 'instant' })
    $('nome').textContent = pele.nome
    $('conta').textContent = `${indice() + 1} de ${peles.length}, ver todas`
    pintarFavs(); salvar()
    const p = pele
    document.fonts?.ready.then(() => { if (pele === p) p.depois?.($('app')) })
    setTimeout(() => { for (const k of [1, -1]) carregarFonte(peles[(indice() + k + peles.length) % peles.length]) }, 900)
  }

  const CORACAO = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></svg>'
  function pintarFavs() {
    $('fav').setAttribute('aria-pressed', favs.includes(pele.id))
    $('todas').innerHTML = peles.map((p, n) => `<li class="${p === pele ? 'on' : ''}"><button type="button" class="ir" data-ir="${n}"><span class="cor">${p.cores.map(c => `<i style="background:${c}"></i>`).join('')}</span><span><b>${n + 1}. ${p.nome}</b><span>${p.ideia}</span></span></button><button type="button" class="fav" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Favoritar ${p.nome}">${CORACAO}</button></li>`).join('')
  }
  const favoritar = id => { favs = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id]; pintarFavs(); salvar() }

  function start() {
    $('prox').onclick = () => irPara(indice() + 1)
    $('ant').onclick = () => irPara(indice() - 1)
    $('fav').onclick = () => favoritar(pele.id)
    $('qual').onclick = () => $('lista').showModal()
    $('fechar').onclick = () => $('lista').close()
    $('verficha').onclick = () => $('app').querySelector('[data-ficha]')?.scrollIntoView({ block: 'center' })
    $('todas').onclick = e => {
      const f = e.target.closest('[data-fav]'), i = e.target.closest('[data-ir]')
      if (f) favoritar(f.dataset.fav)
      if (i) { $('lista').close(); irPara(+i.dataset.ir) }
    }
    $('copiar').onclick = async () => {
      const nomes = peles.filter(p => favs.includes(p.id)).map(p => p.nome)
      const texto = nomes.length ? `Gostei destas: ${nomes.join(', ')}.` : ''
      let ok = 'Marque um coração primeiro'
      if (texto) { try { await navigator.clipboard.writeText(texto); ok = 'Copiado' } catch { ok = texto } }
      $('copiar').textContent = ok
      setTimeout(() => { $('copiar').textContent = 'Copiar favoritas' }, 3000)
    }
    addEventListener('hashchange', vestir)
    addEventListener('keydown', e => {
      if ($('lista').open || e.target.closest?.('.salas')) return
      if (e.key === 'ArrowRight') irPara(indice() + 1)
      if (e.key === 'ArrowLeft') irPara(indice() - 1)
      if (e.key === 'Escape' && mao) pegar(mao)
    })
    let w = innerWidth
    addEventListener('resize', () => { if (w !== innerWidth) { w = innerWidth; pele.depois?.($('app')) } })
    gestos(); vestir()
  }

  return { TIERS, BANCO, ITENS, art, slot, bt, fotos, dados, humorDe, tierDe, start,
    lista: t => listas[t], levado: () => mao, atual: () => atual,
    testar: l => { listas = l; mao = null; preencher() },
    skin: p => peles.push(p) }
})()
