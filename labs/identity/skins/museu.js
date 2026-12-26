{
  const { slot, bt, TIERS, art, ITENS, humorDe } = Lab
  const PAR = ['#7c1d2e', '#1f4d40', '#254a78', '#b9772a', '#8d8a80']
  const EXTRA = [
    '<svg class="ex cord" viewBox="0 0 300 80"><path d="M30 18q60 44 120 0 60 44 120 0" fill="none" stroke="#c9213b" stroke-width="9"/><g fill="#d9b04c"><path d="M26 12h8v60h-8zM146 12h8v60h-8zM266 12h8v60h-8z"/><circle cx="30" cy="9" r="8"/><circle cx="150" cy="9" r="8"/><circle cx="270" cy="9" r="8"/><path d="M14 70h32v8H14zM134 70h32v8h-32zM254 70h32v8h-32z"/></g></svg>',
    '<svg class="ex banco" viewBox="0 0 220 60"><path d="M10 14h200v16H10z" fill="#3a2417"/><path d="M10 14h200v6H10z" fill="#5b3a26"/><path d="M28 30h10v28H28zM182 30h10v28h-10z" fill="#24150c"/></svg>',
    '<svg class="ex vaso" viewBox="0 0 90 130"><path d="M45 92C10 70 14 30 6 14c22 6 32 30 38 50 0-26 4-46 24-62 2 26-8 50-18 70 8-14 18-22 34-26-6 24-20 38-34 46z" fill="#4f9e62"/><path d="M22 88h46l-7 40H29z" fill="#f3efe6"/><path d="M52 88h16l-7 40H49z" fill="#d2cbbd"/></svg>',
    '',
    '<svg class="ex ext" viewBox="0 0 60 110"><path d="M16 34c0-14 28-14 28 0v72H16z" fill="#d11f2f"/><path d="M36 26c5 2 8 4 8 8v72h-9z" fill="#a31322"/><path d="M24 24V12h12v12M30 14C10 10 6 26 6 54" fill="none" stroke="#1b1b1b" stroke-width="5"/><path d="M20 56h20v20H20z" fill="#fff"/></svg>',
  ]
  Lab.skin({
    id: 'museu', nome: 'Museu',
    ideia: 'Uma exposição que se visita andando para o lado. Cada tier é uma sala com parede pintada e moldura.',
    cores: ['#7c1d2e', '#1f4d40', '#d9b04c'],
    fontes: 'family=Bodoni+Moda:opsz,wght@6..96,500;6..96,700&family=Libre+Franklin:wght@450;600;700',
    html: () => `
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova mostra')}</nav></header>
<div class="cart"><h1>Comida de festa e de rua</h1><p>Em cartaz até alguém discordar. Ande pelas salas arrastando para o lado.</p>
<nav class="planta" aria-label="Salas">${TIERS.slice(0, 5).map((t, i) => `<button type="button" data-sala="${i}" style="--p:${PAR[i]}"><b>${t.l}</b><small></small></button>`).join('')}</nav></div>
<div class="salas" tabindex="0" aria-label="Salas da exposição">${TIERS.slice(0, 5).map((t, i) => `<section class="sala s${i}" data-t="${i}" style="--p:${PAR[i]}"><button type="button" class="leg"><b>${t.l}</b><span>${t.n}</span></button>${slot(i)}${EXTRA[i]}<i class="piso"></i></section>`).join('')}</div>
<section class="reserva" data-t="5"><button type="button" class="leg">Reserva técnica<small>obras guardadas, à espera de uma sala</small></button>${slot(5)}</section>
<div class="par"><section class="obra"><div data-ficha></div></section>
<section class="loja"><h2>Catálogo da mostra</h2><p>A exposição inteira cabe num arquivo .tierlist, com imagens e legendas. Monte de novo em qualquer lugar ou leve um cartaz em PNG, JPG ou WebP.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar cartaz', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t) => t === 5 ? `<span class="cx">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}</b>` : `<span class="mold"><span>${art(id, humorDe(id, t))}</span></span><span class="et"><b>${ITENS[id].nome}</b>${ITENS[id].onde}, ${ITENS[id].nota}</span>`,
    ficha: id => `<div class="mold"><span>${art(id, humorDe(id))}</span></div><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${Lab.dados(id)}</div>`,
    depois: app => {
      const s = app.querySelector('.salas'), bs = [...app.querySelectorAll('[data-sala]')]
      bs.forEach((b, i) => { const n = Lab.lista(i).length; b.querySelector('small').textContent = n === 1 ? '1 obra' : `${n} obras`; b.onclick = () => s.scrollTo({ left: s.children[i].offsetLeft - (s.clientWidth - s.children[i].clientWidth) / 2, behavior: 'smooth' }) })
      const marca = () => { const c = s.scrollLeft + s.clientWidth / 2; bs.forEach((b, i) => { const k = s.children[i]; b.classList.toggle('on', c >= k.offsetLeft && c < k.offsetLeft + k.clientWidth) }) }
      s.onscroll = marca; marca()
    },
    css: `
body{background:#f6f3ec;color:#201a17;font:450 16px/1.5 'Libre Franklin',sans-serif}
.s-museu .art{--ln:#201a17;--lw:2.6}
header,.cart,.par,footer{max-width:1160px;margin-inline:auto;padding-inline:16px}
header{display:flex;justify-content:space-between;align-items:center;padding-block:12px}
.logo{font:700 30px/1 'Bodoni Moda',serif;letter-spacing:-.02em}
nav{display:flex;gap:18px}
.bt{min-height:46px;min-width:44px;font-weight:600;border-bottom:2px solid}
.cart{padding-block:20px 24px}
h1{font:500 clamp(48px,13vw,120px)/.94 'Bodoni Moda',serif;letter-spacing:-.03em;text-wrap:balance;max-width:8em}
.cart p{margin:16px 0 18px;max-width:34ch;font-size:18px}
.planta{gap:0;border:3px solid #201a17;max-width:560px}
.planta button{flex:1;min-height:60px;border-left:3px solid #201a17;line-height:1.1;background:#fff}
.planta button:first-child{border:0;flex:1.35}
.planta b{display:block;font:700 23px/1.1 'Bodoni Moda'}.planta small{font-size:13px}
.planta .on{background:var(--p);color:#fff}
.salas{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;position:relative;background:#201a17}
.sala{position:relative;flex:0 0 min(88vw,720px);scroll-snap-align:center;min-height:540px;padding:26px 22px 120px;color:#fff;background:linear-gradient(#0003,#0000 90px),var(--p);border-right:14px solid #f6f3ec;box-shadow:inset 14px 0 18px -12px #0008;display:flex;flex-direction:column}
.sala .leg{display:flex;align-items:center;gap:14px;text-align:left}
.sala .leg b{font:500 104px/.8 'Bodoni Moda';letter-spacing:-.04em;padding-bottom:10px}
.sala .leg span{font:500 27px/1.05 'Bodoni Moda'}
.s3{color:#201a17}.s4{color:#201a17}
.slot{gap:22px 18px;margin:auto 0;align-items:flex-start;justify-content:center;position:relative;z-index:1;padding-top:14px}
.sala .slot:has(.it:nth-child(5)) .it{width:92px!important}.sala .slot:has(.it:nth-child(5)){gap:16px 10px}.sala .it{width:130px;text-align:left;color:#201a17}
.mold{display:block;padding:10px;background:linear-gradient(135deg,#f0d27e,#b4822c 45%,#e8c466 60%,#93661c);box-shadow:inset 0 0 0 2px #7d5615,0 12px 14px -4px #0008}
.mold>span{display:block;background:#f6f0df;padding:24px 16px 12px;box-shadow:inset 0 3px 5px #0005}
.s1 .mold,.s2 .mold{background:linear-gradient(135deg,#5a3b25,#2f1c0f 50%,#6b4a30);box-shadow:inset 0 0 0 2px #1c0f07,0 12px 14px -4px #0007}
.s3 .mold{background:#fbfaf6;box-shadow:inset 0 0 0 1px #ccc3b2,0 8px 10px -4px #0006}
.s4 .mold{background:#6f6c64;padding:6px;box-shadow:0 6px 8px -4px #0007}.s4 .it{transform:rotate(-4deg)}
.et{display:block;background:#fff;padding:6px 8px;margin-top:12px;font-size:13px;line-height:1.25;box-shadow:0 1px 3px #0005}.et b{display:block;font-size:15px;font-weight:700}
.s0 .slot::before{content:"";position:absolute;z-index:-1;inset:-150px 0 -20px;background:linear-gradient(#ffe9b000,#ffe9b055);clip-path:polygon(42% 0,58% 0,104% 100%,-4% 100%)}
.piso{position:absolute;left:0;right:0;bottom:0;height:92px;background:linear-gradient(#0004,#0000 40px),repeating-linear-gradient(90deg,#a87647 0 58px,#956338 58px 60px,#b58350 60px 118px,#8d5c33 118px 120px);border-top:12px solid #f6f3ec}
.ex{position:absolute;z-index:2;bottom:26px;left:22px}.cord{width:min(82%,340px);left:50%;transform:translateX(-50%)}.banco{width:190px;left:50%;transform:translateX(-50%)}.vaso{width:70px;left:auto;right:20px}.ext{width:42px;bottom:60px;left:auto;right:26px}
.it.mao .mold{outline:4px solid #fff;outline-offset:3px;transform:rotate(-3deg)}
.sala.alvo,.levando .sala:hover{background:linear-gradient(#fff3,#fff2),var(--p)}
.sala .vazio::after{content:"Parede livre";border:2px dashed;padding:46px 30px;opacity:.9}
.reserva{background:#d9cdb8;padding:22px 16px 30px;border-top:14px solid #fff}
.reserva .leg{display:block;margin:auto;text-align:center;font:500 32px/1.1 'Bodoni Moda'}.reserva small{display:block;font:450 16px/1.4 'Libre Franklin';margin-top:4px}
.cx{display:block;background:repeating-linear-gradient(#0000 0 26px,#8b5f30 26px 28px),#c9965a;border:7px solid #a87439;padding:20px 14px 8px}
.reserva .it{width:104px;font-size:15px}.reserva .it b{display:block;font-weight:600;margin-top:6px;line-height:1.15}
.par{padding-block:44px 26px;display:grid;gap:44px}
[data-ficha]{display:grid;grid-template-columns:minmax(120px,38%) 1fr;gap:20px;align-items:center}
h2{font:500 clamp(34px,9vw,54px)/1 'Bodoni Moda';letter-spacing:-.02em;margin-bottom:8px}
dl{margin-top:12px}dl div{display:flex;gap:10px;border-top:1px solid #201a1755;padding:6px 0}dt{width:48px;flex:none}dd{font-weight:600}
.loja p{max-width:46ch;margin-bottom:12px}.loja .bt{background:#7c1d2e;color:#fff;border:0;padding:0 20px;margin:0 8px 8px 0}.loja .b2{background:#1f4d40}
footer{padding-bottom:20px}
@media(min-width:800px){.sala{min-height:600px}.sala .it{width:160px}.sala .leg b{font-size:150px}.sala .leg span{font-size:36px}.s0 .it{width:210px}.cart{display:grid;grid-template-columns:1.4fr 1fr;align-items:end;gap:0 50px}.cart h1{grid-row:span 2}.par{grid-template-columns:1fr 1fr;align-items:center}.reserva .slot{gap:14px 34px}}`,
  })
}
