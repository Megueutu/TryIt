{
  const { slot, bt, TIERS, art, ITENS, humorDe, dados } = Lab
  const COR = ['#e2001a', '#0060a9', '#f7a600', '#00963f', '#8a8f94']
  const seta = '<svg viewBox="0 0 40 40"><path d="M4 20h28M20 6l14 14-14 14" fill="none" stroke="currentColor" stroke-width="6"/></svg>'
  Lab.skin({
    id: 'metro', nome: 'Metrô',
    ideia: 'Mapa de linhas. Cada tier é uma linha colorida e cada item, uma estação que você muda de trajeto.',
    cores: ['#ffffff', '#111111', '#e2001a'],
    fontes: 'family=Overpass:wght@500;700;900',
    html: () => `
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
<div class="painel"><h1>${seta}Comida de festa e de rua</h1></div>
<div class="mapa"><svg class="linhas" aria-hidden="true"></svg><p class="hub">Estação TierIt</p>
${TIERS.slice(0, 5).map((t, i) => `<section class="ln l${i}" data-t="${i}" style="--c:${COR[i]}"><button type="button" class="leg"><b>${t.l}</b><span>Linha ${t.n}</span></button>${slot(i)}</section>`).join('')}
<section class="ln obra" data-t="5"><button type="button" class="leg"><b>!</b><span>Em obras: estações sem linha</span></button>${slot(5)}</section></div>
<div class="infos"><section class="est"><div data-ficha></div></section>
<section class="bilhete"><h2>Bilhete único</h2><p>A rede inteira viaja num arquivo .tierlist, com imagens e notas. Quem receber desembarca no mesmo mapa.</p><div>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</div></section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t) => `<span class="ic">${art(id, humorDe(id, t))}</span><i class="pt"></i><b>${ITENS[id].nome}</b>`,
    ficha: id => { const t = Lab.tierDe(id); return `<div class="tp" style="--c:${COR[t] || '#111'}"><b>${TIERS[t].l || '!'}</b><h2>${ITENS[id].nome}</h2></div><div class="cp"><div>${art(id, humorDe(id))}</div><p>${ITENS[id].obs}</p></div>${dados(id)}` },
    depois: app => {
      const mapa = app.querySelector('.mapa'), svg = app.querySelector('.linhas'), m = mapa.getBoundingClientRect(), hub = app.querySelector('.hub').getBoundingClientRect()
      const passo = m.width > 700 ? 18 : 10, x0 = m.width > 700 ? 30 : 12, esp = m.width > 700 ? 11 : 7
      let s = ''
      app.querySelectorAll('.ln').forEach(sec => {
        const t = +sec.dataset.t, l = {}
        sec.querySelectorAll('.pt').forEach(p => { const r = p.getBoundingClientRect(), y = Math.round(r.y + r.height / 2 - m.y); (l[y] ||= []).push(r.x + r.width / 2 - m.x) })
        const ys = Object.keys(l).map(Number)
        if (t === 5) { ys.forEach(y => { s += `<path d="M${Math.min(...l[y]) - 30} ${y}H${Math.max(...l[y]) + 30}" stroke="#111" stroke-width="${esp}" stroke-dasharray="14 9"/>` }); return }
        const x = x0 + (4 - t) * passo, topo = hub.y - m.y + hub.height / 2
        if (!ys.length) { const r = sec.querySelector('.slot').getBoundingClientRect(); const y = r.y - m.y + 30; ys.push(y); l[y] = [r.x - m.x + 46] }
        ys.forEach(y => { const f = Math.max(...l[y]) + (l[y].length ? 26 : 0); s += `<path d="M${x} ${topo}V${y - 18}l18 18H${f}M${f} ${y - 10}v20" stroke="${COR[t]}" stroke-width="${esp}"/>` })
      })
      svg.setAttribute('viewBox', `0 0 ${m.width} ${m.height}`); svg.innerHTML = `<g fill="none" stroke-linejoin="round">${s}</g>`
    },
    css: `
body{background:#fff;color:#111;font:500 17px/1.4 Overpass,sans-serif}
.s-metro .art{--ln:#111;--lw:3}
header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;max-width:1200px;margin:auto}
.logo{font-weight:900;font-size:28px;letter-spacing:-.04em}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:4px 16px 0;font-weight:700;border-radius:6px;background:#ececec}
.bt:active{background:#d5d5d5}
.painel{background:#111;color:#fff;padding:22px max(16px,calc(50vw - 584px)) 18px}
h1{font-weight:900;font-size:clamp(36px,10vw,92px);line-height:.98;letter-spacing:-.035em;position:relative;padding-left:1.15em;text-wrap:balance;max-width:11em}
h1 svg{position:absolute;left:0;top:-.02em;width:.9em;height:.9em;color:#f7a600}
.mapa{position:relative;max-width:1200px;margin:auto;padding:22px 12px 10px 78px;background:linear-gradient(#0000,#0000)}
.linhas{position:absolute;inset:0;z-index:1;pointer-events:none;width:100%;height:100%;overflow:visible}
.hub{position:relative;width:fit-content;margin:0 0 10px -72px;background:#fff;border:5px solid #111;border-radius:99px;padding:8px 20px 4px;font-weight:900;z-index:3;min-width:64px}
.ln{position:relative;padding:14px 0 22px}
.leg{display:flex;align-items:center;gap:10px;font-weight:900;font-size:20px;line-height:1.1;min-height:48px;position:relative;z-index:2;letter-spacing:-.02em}
.leg b{background:var(--c,#111);color:#fff;width:44px;height:44px;border-radius:50%;font-size:27px;display:grid;place-items:center;padding-top:5px}
.leg span{padding-top:5px}
.l2 .leg b{color:#111}
.ln.alvo .leg b,.levando .ln:hover .leg b{outline:4px solid #111;outline-offset:3px}
.slot{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:16px 4px;min-height:80px;align-items:start;justify-items:center}
.it{width:90px;text-align:center;line-height:1.05;font-size:15px;padding-top:4px}
.ic{display:block;width:58px;height:58px;margin:0 auto 8px;display:flex;align-items:flex-end}
.pt{display:block;width:24px;height:24px;border-radius:50%;background:#fff;border:5px solid #111;margin:0 auto 7px;position:relative;z-index:2}
.it b{font-weight:700}
.it.mao .pt{background:#f7a600;transform:scale(1.4)}
.obra{margin:8px -12px 0 -78px;padding:20px 16px 22px;background:linear-gradient(#fff,#fff) 0 12px/100% calc(100% - 24px) no-repeat,repeating-linear-gradient(115deg,#111 0 18px,#f7a600 18px 36px)}
.obra .leg{padding-top:8px}
.infos{max-width:1200px;margin:auto;padding:34px 16px;display:grid;gap:28px}
.est{border:5px solid #111;border-radius:14px;overflow:hidden}
.tp{background:var(--c);color:#fff;display:flex;align-items:center;gap:14px;padding:12px 16px}
.tp b{background:#fff;color:#111;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:26px;padding-top:5px;flex:none}
h2{font-weight:900;font-size:30px;line-height:1;letter-spacing:-.03em;padding-top:6px}
.tp[style*=f7a600]{color:#111}
.cp{display:grid;grid-template-columns:110px 1fr;gap:18px;padding:26px 18px 14px;align-items:center;font-size:19px}
.est dl{display:grid;grid-template-columns:auto auto 1fr;border-top:5px solid #111}.est dl div{padding:12px 18px 8px;border-right:2px solid #111}.est dl div:last-child{border:0}dt{font-size:15px}dd{font-weight:900;font-size:20px;line-height:1.1}
.bilhete{background:linear-gradient(#111,#111) 0 26px/100% 40px no-repeat,#f7a600;border-radius:14px;padding:90px 20px 20px;align-self:stretch}
.bilhete p{max-width:36em;margin:8px 0 16px}.bilhete .bt{background:#fff;margin:0 8px 8px 0}.bilhete .b2{background:#111;color:#fff}
footer{max-width:1200px;margin:auto;padding:0 16px 20px}
@media(min-width:800px){.mapa{padding:34px 20px 20px 170px}.hub{margin-left:-154px;font-size:22px;padding:12px 26px 8px}.slot{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}.it{width:138px;font-size:18px}.ic{width:84px;height:84px}.pt{width:32px;height:32px;border-width:6px}.obra{margin-left:-170px;margin-right:-20px}.obra .leg{padding-left:134px}.infos{grid-template-columns:1fr 1fr}.leg{font-size:25px}.leg b{width:54px;height:54px;font-size:33px}}`,
  })
}
