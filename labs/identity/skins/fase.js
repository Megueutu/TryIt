{
  const { slot, bt, TIERS, art, ITENS, humorDe, lista } = Lab
  const TOM = [[20, 48, 44], [58, 122, 84], [148, 188, 84], [232, 240, 196]]
  const cache = {}
  // Reduz o desenho a 44 pontos de largura e quatro tons, como numa telinha portátil
  function sprite(cv, id, h) {
    const k = id + h, pinta = q => { cv.width = q.width; cv.height = q.height; cv.getContext('2d').drawImage(q, 0, 0) }
    if (cache[k]) return pinta(cache[k])
    const cs = getComputedStyle(cv), v = n => cs.getPropertyValue(n).trim()
    let s = art(id, h, true).replace(/var\(--ln\)/g, '#0a201d').replace(/var\(--lw\)/g, '4.6').replace(/var\(--som,#0000\)/g, 'none')
    s = s.replace(/var\(--([abcf])\)/g, (_, n) => { const c = v(`--${n}`); return c.startsWith('var') || !c ? '#0a201d' : c })
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="528" height="672" ').replace(/viewBox="[^"]+"/, 'viewBox="-5 -30 110 140"').replace('<ellipse class="som" cx="50" cy="104" rx="36" ry="5"/>', '')
    const im = new Image()
    im.onload = () => {
      const w = 44, a = 56, q = document.createElement('canvas'); q.width = w; q.height = a
      const x = q.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, a)
      const d = x.getImageData(0, 0, w, a), p = d.data
      for (let i = 0; i < p.length; i += 4) {
        if (p[i + 3] < 120) { p[i + 3] = 0; continue }
        const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255, t = TOM[l < .27 ? 0 : l < .5 ? 1 : l < .74 ? 2 : 3]
        p[i] = t[0]; p[i + 1] = t[1]; p[i + 2] = t[2]; p[i + 3] = 255
      }
      x.putImageData(d, 0, 0); cache[k] = q; pinta(q)
    }
    im.src = 'data:image/svg+xml,' + encodeURIComponent(s)
  }
  const cv = (id, h) => `<canvas class="a-${id}" width="44" height="56" data-p="${id}" data-h="${h}"></canvas>`
  const px = (w, h, r) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' shape-rendering='crispEdges'>${r}</svg>`)}")`
  const R = (x, y, w, h, c) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${c}'/>`
  const chao = px(16, 16, R(0, 0, 16, 16, '#3a7a54') + R(0, 0, 16, 4, '#94bc54') + R(0, 0, 16, 1, '#14302c') + R(2, 4, 3, 2, '#94bc54') + R(9, 4, 4, 1, '#94bc54') + R(11, 5, 1, 1, '#94bc54') + R(3, 9, 3, 2, '#14302c') + R(11, 12, 3, 2, '#14302c') + R(9, 8, 2, 1, '#94bc54') + R(0, 15, 16, 1, '#14302c'))
  const espinho = px(8, 8, R(3, 0, 2, 2, '#14302c') + R(2, 2, 4, 3, '#14302c') + R(1, 5, 6, 3, '#14302c') + R(3, 3, 1, 4, '#94bc54'))
  const nuvem = px(40, 14, R(8, 2, 14, 10, '#fbfde8') + R(4, 6, 32, 6, '#fbfde8') + R(18, 0, 10, 12, '#fbfde8') + R(4, 12, 32, 1, '#94bc54'))
  const morro = px(64, 32, [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(28 - i * 4, i * 4, 8 + i * 8, 4, '#c3d98a')).join('') + R(26, 10, 3, 3, '#94bc54') + R(38, 18, 3, 3, '#94bc54') + R(18, 22, 3, 3, '#94bc54'))
  Lab.skin({
    id: 'fase', nome: 'Fase',
    ideia: 'Jogo de plataforma portátil em quatro tons de verde. Subir de tier é passar de fase.',
    cores: ['#e8f0c4', '#94bc54', '#14302c'],
    fontes: 'family=Jersey+10',
    html: () => `
<header><b class="logo">TierIt</b><dl><div><dt>Itens</dt><dd id="pl"></dd></div><div><dt>Topo</dt><dd id="tp"></dd></div></dl></header>
<div class="titulo"><h1>Comida de festa e de rua</h1><p>Escolha um item e aperte a plataforma</p><nav>${bt('nova', 'Nova lista')}${bt('abrir', 'Abrir arquivo')}</nav></div>
<div class="fase">${TIERS.slice(0, 5).map((t, i) => `<section class="pl p${i}" data-t="${i}"><button type="button" class="leg"><b>${t.l}</b><span>${t.n}</span></button>${slot(i)}<i class="bloco"></i></section>`).join('')}<i class="esp"></i></div>
<section class="saida" data-t="5"><button type="button" class="leg">Largada: escolha quem entra</button>${slot(5)}<i class="bloco"></i></section>
<div class="menu"><section class="cxa"><div data-ficha></div></section>
<section class="cxa"><h2>Salvar jogo</h2><p>O progresso cabe num arquivo .tierlist, com imagens e notas. Carregue em outro aparelho e continue de onde parou.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t) => `${cv(id, humorDe(id, t))}<b>${ITENS[id].nome}</b>`,
    ficha: id => `<div class="pers">${cv(id, humorDe(id))}</div><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${Lab.dados(id)}<div class="vida" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(parseFloat(ITENS[id].nota.replace(',', '.'))) ? 'on' : ''}"></i>`).join('')}</div></div>`,
    depois: app => {
      app.querySelectorAll('canvas[data-p]').forEach(c => sprite(c, c.dataset.p, +c.dataset.h))
      app.querySelector('#pl').textContent = `${12 - lista(5).length}/12`
      app.querySelector('#tp').textContent = lista(0)[0] ? ITENS[lista(0)[0]].nome : 'vago'
    },
    css: `
body{background:#14302c;color:#14302c;font:400 22px/1.15 'Jersey 10',monospace}
.s-fase{background:${nuvem} calc(100% + 60px) 74px/180px 63px no-repeat,${nuvem} -50px 300px/160px 56px no-repeat,${nuvem} -40px 760px/200px 70px no-repeat,#e8f0c4}
.s-fase .a-brigadeiro{--f:#fff3dc}
canvas{image-rendering:pixelated;display:block;width:88px;height:112px;margin:0 auto}
header{background:#14302c;color:#e8f0c4;display:flex;justify-content:space-between;align-items:center;padding:10px 16px}
.logo{font-size:38px;line-height:1}
header dl{display:flex;gap:20px}header dt{font-size:19px;color:#94bc54;line-height:1.1}header dd{line-height:1.1;font-size:22px}
.titulo{text-align:center;padding:38px 16px 20px;max-width:900px;margin:auto}
h1{font-weight:400;font-size:clamp(74px,21vw,150px);line-height:.72;text-shadow:3px 3px 0 #94bc54;text-wrap:balance}
.titulo p{margin:26px 0 14px;font-size:24px}
.bt{min-height:46px;padding:0 16px;background:#e8f0c4;box-shadow:0 -4px 0 #14302c,0 4px 0 #14302c,-4px 0 0 #14302c,4px 0 0 #14302c;margin:6px}
.bt:hover,.bt:active{background:#94bc54}
.fase{position:relative;max-width:1180px;margin:auto;padding:10px 0 74px;background:${morro} 0 100%/384px 192px repeat-x}
.pl{position:relative;width:88%;padding:14px 12px 48px}
.pl:nth-child(odd){margin-left:12%}
.bloco{position:absolute;left:0;right:0;bottom:0;height:48px;background:${chao} 0 0/48px 48px}
.pl:nth-child(even) .bloco{left:-20px}.pl:nth-child(odd) .bloco{right:-60vw}
.pl .leg{position:relative;z-index:2;display:inline-flex;align-items:center;gap:10px;background:#14302c;color:#e8f0c4;padding:0 14px 0 10px;font-size:25px;min-height:48px;margin-bottom:4px}
.leg b{font-size:48px;line-height:1;color:#94bc54;font-weight:400}
.pl .leg::after{content:"";position:absolute;left:14px;top:100%;width:8px;height:8px;background:#14302c}
.pl.alvo .leg,.levando .pl:hover .leg{background:#3a7a54}
.p0{padding-top:20px}
.slot{align-items:flex-end;gap:0 2px;position:relative;z-index:1;min-height:112px}
.it{width:92px;font-size:23px;line-height:.85;display:flex;flex-direction:column}
.it canvas{order:2;margin-bottom:-1px}
.it b{font-weight:400;order:1;margin-bottom:-14px;min-height:34px;display:grid;align-items:end;position:relative;z-index:1}
.p0 .it b{margin-bottom:0}
.pl .it:nth-child(odd) canvas,.saida .it:nth-child(even) canvas{animation:q 1s steps(2) infinite}@keyframes q{50%{transform:translateY(-4px)}}
.it.mao b{background:#14302c;color:#e8f0c4;padding:3px;align-items:center}
.p0 canvas{width:132px;height:168px;margin-inline:-14px}.p0 .it{width:104px}
.esp{position:absolute;left:-50vw;right:-50vw;bottom:0;height:32px;background:${espinho} 0 0/32px 32px}
.saida{position:relative;background:#94bc54;padding:18px 16px 48px;border-top:8px solid #14302c}
.saida .leg{display:block;margin:auto;font-size:29px;min-height:44px}
.saida .slot{justify-content:center;gap:0 10px}
.menu{background:#14302c;padding:34px 20px 20px;display:grid;gap:28px}
.cxa{background:#e8f0c4;padding:20px;box-shadow:0 -4px 0 #e8f0c4,inset 0 0 0 4px #e8f0c4,inset 0 0 0 8px #14302c;max-width:560px;margin:auto;width:100%;padding:26px 22px}
[data-ficha]{display:grid;grid-template-columns:110px 1fr;gap:16px;align-items:center}
.pers{background:#94bc54;padding:14px 0 0}
h2{font-weight:400;font-size:42px;line-height:1;margin-bottom:8px}
.cxa dl{margin:10px 0}.cxa dl div{display:flex;gap:8px}.cxa dt{width:46px;flex:none;color:#2d6245}.cxa dd{line-height:1.15}
.vida{display:flex;gap:4px;flex-wrap:wrap}.vida i{width:12px;height:16px;box-shadow:inset 0 0 0 3px #14302c}.vida .on{background:#14302c}
.cxa .bt{margin:14px 14px 0 4px}.b2{background:#94bc54}
footer{background:#14302c;color:#e8f0c4;padding:14px 20px 110px;margin-bottom:-90px;text-align:center}
@media(min-width:800px){.pl,.pl:nth-child(odd){width:52%;margin-left:calc((4 - var(--k)) * 12%)}.p0{--k:0}.p1{--k:1}.p2{--k:2}.p3{--k:3}.p4{--k:4}.pl .bloco,.pl:nth-child(odd) .bloco,.pl:nth-child(even) .bloco{left:0;right:0}.menu{grid-template-columns:1fr 1fr;padding-inline:max(30px,calc(50vw - 570px))}.it{width:112px}.p0 canvas{width:176px;height:224px;margin-inline:-20px}.p0 .it{width:136px}.fase{max-width:none}.titulo{padding-bottom:0}}`,
  })
}
