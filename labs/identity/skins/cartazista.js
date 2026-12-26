{
  const { slot, bt, TIERS, art, ITENS, humorDe } = Lab
  const preco = n => { const [a, b] = n.split(','); return `<em><i>${a}</i><sup>,${b}0</sup></em>` }
  Lab.skin({
    id: 'cartazista', nome: 'Cartazista',
    ideia: 'Cartaz de mercado pintado à mão. Cada tier é uma promoção e a nota vira preço.',
    cores: ['#ffe000', '#e4061d', '#0b3ea9'],
    fontes: 'family=Knewave&family=Barlow+Condensed:wght@500;700;800',
    html: () => `
<div class="toldo"></div>
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
<h1>Comida de festa e de rua</h1>
<div class="mural">${TIERS.slice(0, 5).map((t, i) => `<section class="c c${i}" data-t="${i}"><i class="fita"></i><button type="button" class="leg"><b>${t.l}</b><span>${['Só hoje!', 'Leve três', 'Oferta', 'Queima', 'Últimas peças!'][i]}<small>${t.n}</small></span></button>${slot(i)}</section>`).join('')}</div>
<section class="gondola" data-t="5"><button type="button" class="leg">Gôndola <small>chegou agora, falta pôr preço</small></button>${slot(5)}<i class="trilho"></i></section>
<div class="baixo"><section class="encarte"><div data-ficha></div></section>
<section class="cupom"><h2>Cupom da lista</h2><dl><div><dt>12 itens com imagem</dt><dd>incluso</dd></div><div><dt>Notas e campos</dt><dd>incluso</dd></div><div><dt>Cadastro</dt><dd>não tem</dd></div><div class="tot"><dt>Total</dt><dd>0,00</dd></div></dl><p>Leve tudo num arquivo .tierlist ou em imagem.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t) => `<span class="foto">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}</b>${t === 5 ? '' : preco(ITENS[id].nota)}`,
    ficha: id => `<div class="g">${art(id, humorDe(id))}</div><div><h2>${ITENS[id].nome}</h2>${preco(ITENS[id].nota)}<p>${ITENS[id].obs}</p><p><b>Onde achar:</b> ${ITENS[id].onde.toLowerCase()}</p></div>`,
    css: `
body{background:#eef4f7;color:#0a2a75;font:500 19px/1.3 'Barlow Condensed',sans-serif}
.s-cartazista{background:linear-gradient(#dce7ed 2px,#0000 2px) 0 0/72px 72px,linear-gradient(90deg,#dce7ed 2px,#fbfdfe 2px) 0 0/72px 72px}
.toldo{height:58px;background:repeating-linear-gradient(90deg,#e4061d 0 36px,#fff 36px 72px);-webkit-mask:radial-gradient(circle 18px at 18px 40px,#000 98%,#0000) 0 0/36px 100%,linear-gradient(#000 0 0) 0 0/100% 40px no-repeat;mask:radial-gradient(circle 18px at 18px 40px,#000 98%,#0000) 0 0/36px 100%,linear-gradient(#000 0 0) 0 0/100% 40px no-repeat;filter:drop-shadow(0 5px 0 #0002)}
header,h1,.mural,.gondola,.baixo,footer{max-width:1160px;margin-inline:auto}
header{display:flex;justify-content:space-between;align-items:center;padding:8px 16px}
.logo{font:400 36px/1 Knewave;color:#e4061d;transform:rotate(-4deg)}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:0 18px;background:#0b3ea9;color:#fff;font-weight:700;border-radius:4px}
.bt:active{background:#072a78}
h1{font:400 clamp(50px,14.5vw,124px)/.9 Knewave;color:#0b3ea9;padding:14px 16px 26px;transform:rotate(-2deg);text-wrap:balance;transform-origin:0 50%}
.mural{display:grid;grid-template-columns:repeat(2,1fr);gap:22px 12px;padding:0 12px;align-items:start}
.c{position:relative;grid-column:span 2;padding:18px 14px 16px;background:#ffe000;color:#e4061d;box-shadow:0 2px 0 #0002,0 8px 14px #0a2a7533;transform:rotate(-.8deg)}
.fita{position:absolute;top:-12px;left:50%;width:78px;height:24px;background:#e9dcb0cc;transform:translateX(-50%) rotate(-3deg)}
.leg{display:flex;align-items:center;gap:10px;width:100%;line-height:1}
.leg b{font:400 118px/.82 Knewave;letter-spacing:-.03em;padding-right:8px}
.leg span{font:400 32px/.95 Knewave;color:#0b3ea9;transform:rotate(-3deg)}
.leg small{display:block;font:700 19px/1.1 'Barlow Condensed';margin-top:6px}
.c0{border:8px solid #e4061d}.c0 .leg b{font-size:176px}.c0 .leg span{font-size:46px}
.c1{background:#fff;border:8px solid #0b3ea9;transform:rotate(.7deg)}
.c2,.c3{grid-column:span 1}.c2 .leg,.c3 .leg{flex-wrap:wrap;gap:4px}
.c3{background:#0b3ea9;color:#ffe000;transform:rotate(1.4deg);margin-top:18px}.c3 .leg span{color:#fff}
.c4{background:#e4061d;color:#fff;transform:rotate(-1.6deg);display:flex;flex-wrap:wrap;align-items:center;gap:0 14px}.c4 .leg{width:auto}.c4 .leg span{color:#ffe000}
.c.alvo,.levando .c:hover{transform:scale(1.02);z-index:3}
.slot{gap:14px 8px;margin-top:14px;min-height:60px}
.it{width:98px;line-height:1;padding-bottom:4px}
.foto{display:block;background:#fff;border-radius:50%;padding:20px 16px 12px}
.c1 .foto{background:#fff3a0}
.it b{display:block;font-weight:800;font-size:19px;color:#0a2a75;margin-top:6px}
.c3 .it b,.c4 .it b{color:#fff}
.it em,.g+div em{font:400 30px/1 Knewave;color:#e4061d;display:inline-flex;align-items:flex-start}
.it em sup{font-size:17px;line-height:1.1;vertical-align:0}.it i,.g+div i{font-style:normal}
.c3 .it em,.c4 .it em{color:#ffe000}
.c0 .it{width:132px}.c0 .it em{font-size:44px}.c0 .it em sup{font-size:24px}.c0 .it b{font-size:23px}
.it.mao .foto{background:#ffb3c0;transform:rotate(-6deg)}
.gondola{margin-top:40px;position:relative;padding:20px 14px 62px;background:linear-gradient(#8fa6b3,#b7c7d0);border:solid #5b7280;border-width:10px 10px 0}
.gondola .leg{display:block;font:400 32px/1 Knewave;color:#fff;text-shadow:0 2px 0 #41545f;min-height:44px}
.gondola .leg small{color:#10222c;text-shadow:none}
.gondola .slot{justify-content:center;align-items:flex-end;position:relative;z-index:1}
.gondola .it{width:92px}.gondola .foto{background:none;padding:10px 6px 0}
.gondola .it b{background:#fff;border:2px solid #0a2a75;padding:5px 4px;position:relative;top:34px;min-height:36px;display:grid;place-items:center;font-size:17px;margin-top:-26px}
.trilho{position:absolute;left:-10px;right:-10px;bottom:0;height:60px;background:linear-gradient(#5b7280 0 10px,#e4061d 10px)}
.baixo{display:grid;gap:26px;padding:34px 16px}
.encarte{background:#fff;padding:18px;box-shadow:0 8px 14px #0a2a7522;transform:rotate(-.6deg)}.encarte [data-ficha]{display:grid;grid-template-columns:42% 1fr;gap:16px;align-items:center}
.g{background:#ffe000;border-radius:50%;padding:22% 16% 12%}
h2{font:400 36px/.95 Knewave;color:#0b3ea9}
.g+div em{font-size:72px}.g+div em sup{font-size:36px;line-height:1.1}.g+div p{margin-top:6px}
.cupom{background:#fff;padding:24px 20px 34px;filter:drop-shadow(0 6px 8px #0a2a7530);clip-path:polygon(0 0,100% 0,100% calc(100% - 10px),95% 100%,90% calc(100% - 10px),85% 100%,80% calc(100% - 10px),75% 100%,70% calc(100% - 10px),65% 100%,60% calc(100% - 10px),55% 100%,50% calc(100% - 10px),45% 100%,40% calc(100% - 10px),35% 100%,30% calc(100% - 10px),25% 100%,20% calc(100% - 10px),15% 100%,10% calc(100% - 10px),5% 100%,0 calc(100% - 10px))}
.cupom dl{margin:12px 0}.cupom dl div{display:flex;justify-content:space-between;border-bottom:2px dotted #7f95c2;padding:5px 0}.cupom .tot{font:400 32px/1.2 Knewave;color:#e4061d;border:0;padding-top:10px}
.cupom .bt{margin:12px 8px 0 0}.b2{background:#e4061d}
footer{padding:0 16px 20px}
@media(min-width:800px){.mural{grid-template-columns:repeat(12,1fr);gap:30px 24px}.c0{grid-column:span 7}.c1{grid-column:span 5}.c2{grid-column:span 4}.c3{grid-column:span 3}.c4{grid-column:span 5}.c0 .leg b{font-size:250px}.c0 .leg span{font-size:72px}.it{width:112px}.c0 .it{width:170px}.baixo{grid-template-columns:1.4fr 1fr;align-items:center;gap:60px}.gondola .slot{gap:14px 40px}}`,
  })
}
