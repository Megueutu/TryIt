{
  const { slot, bt, TIERS, art, ITENS, humorDe } = Lab
  const ruido = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -11 3.900"/></filter><rect width="240" height="240" filter="url(#n)" opacity=".4"/></svg>')}")`
  // Rasgo irregular, igual em toda visita
  const rasgo = s => { let r = s * 9301; const n = () => (r = (r * 9301 + 49297) % 233280) / 233280, p = []; for (let i = 0; i <= 26; i++) p.push(`${(i / 26 * 100).toFixed(1)}% ${(n() * 11).toFixed(1)}px`); for (let i = 26; i >= 0; i--) p.push(`${(i / 26 * 100).toFixed(1)}% calc(100% - ${(n() * 11).toFixed(1)}px)`); return `polygon(${p.join()})` }
  Lab.skin({
    id: 'zine', nome: 'Zine',
    ideia: 'Xerox, tesoura e cola. Letras recortadas de lugares diferentes e um marca-texto.',
    cores: ['#101010', '#ffffff', '#dcff2e'],
    fontes: 'family=Special+Elite&family=Rubik+Mono+One&family=Alfa+Slab+One&family=Anton',
    html: () => `
<header><b class="logo"><i>T</i><i>i</i><i>e</i><i>r</i><i>I</i><i>t</i></b><nav>${bt('abrir', 'abrir')}${bt('nova', 'nova')}</nav></header>
<div class="capa"><h1>${['Comida', 'de', 'festa', 'e de', 'rua'].map((w, i) => `<span class="w${i}">${w}</span>`).join(' ')}</h1><div class="cara">${art('coxinha', 0)}</div><p class="tira">Recorte um item, cole numa tira. A cola não seca, pode mudar de ideia.</p></div>
${TIERS.slice(0, 5).map((t, i) => `<section class="z z${i}" data-t="${i}" style="clip-path:${rasgo(i + 3)}"><button type="button" class="leg"><b>${t.l}</b><span>${t.n}</span></button>${slot(i)}</section>`).join('')}
<section class="env" data-t="5"><button type="button" class="leg">envelope: recortes soltos</button>${slot(5)}</section>
<div class="par"><section class="fx" style="clip-path:${rasgo(11)}"><div data-ficha></div></section>
<section class="cop"><h2>Copie. Passe. Adiante.</h2><p>A lista inteira vira um arquivo .tierlist, com imagens e notas dentro. Quem receber abre igual e recorta do jeito dela.</p>${bt('baixar', 'baixar .tierlist')}${bt('imagem', 'baixar imagem', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    ficha: id => `<div class="fo">${art(id, humorDe(id))}</div><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${Lab.dados(id)}</div>`,
    css: `
body{background:#101010;color:#101010;font:400 17px/1.45 'Special Elite',monospace}
.s-zine{background:${ruido},#101010;padding-top:1px}
.s-zine .art{--ln:#101010;--lw:4;--a:#fff;--b:#b4b4b4;--c:#fff;--f:#101010}
.s-zine .a-brigadeiro{--a:#101010;--b:#fff;--f:#fff}.s-zine .a-acai,.s-zine .a-pudim,.s-zine .a-churros{--b:#101010}.s-zine .a-guarana{--a:#8d8d8d;--b:#fff}
.s-zine .coroa{fill:#dcff2e}
header{display:flex;justify-content:space-between;align-items:center;max-width:1080px;margin:auto;padding:12px 16px}
.logo{display:flex;align-items:center;font-size:30px;line-height:1}
.logo i{font-style:normal;background:#fff;padding:5px 6px 3px;margin-right:-1px}
.logo i:nth-child(1){font-family:'Alfa Slab One';transform:rotate(-6deg)}.logo i:nth-child(2){font-family:Anton;background:#dcff2e;transform:translateY(4px)}.logo i:nth-child(3){background:#101010;color:#fff;box-shadow:0 0 0 2px #fff;transform:rotate(5deg)}.logo i:nth-child(4){font-family:'Alfa Slab One';font-size:24px}.logo i:nth-child(5){font-family:'Rubik Mono One';transform:rotate(-4deg);background:#dcff2e}.logo i:nth-child(6){font-family:Anton;transform:translateY(-3px)}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:4px 16px 0;background:#fff;color:#101010}
.bt:active{background:#dcff2e}
.capa{position:relative;max-width:1080px;margin:auto;padding:22px 16px 30px;min-height:470px}
h1{position:relative;z-index:2;font-weight:400;display:flex;flex-wrap:wrap;gap:0 2px;align-items:center;max-width:820px;line-height:1}
h1 span{display:inline-block;background:#fff;padding:10px 12px 4px}
.w0{font:400 clamp(70px,20vw,190px)/.9 'Alfa Slab One';transform:rotate(-3deg)}
.w1{font:400 clamp(44px,12vw,110px)/1 'Special Elite';background:#101010!important;color:#fff;box-shadow:0 0 0 3px #fff;transform:rotate(6deg)}
.w2{font:400 clamp(76px,21vw,200px)/.95 Anton;background:#dcff2e!important;transform:rotate(2deg);z-index:1}
.w3{font:400 clamp(32px,9vw,84px)/1 'Rubik Mono One';transform:rotate(-7deg)}
.w4{font:400 clamp(80px,23vw,220px)/.85 'Special Elite';transform:rotate(-2deg);margin-top:-6px}
.cara{position:absolute;right:-8px;bottom:16px;width:min(47vw,220px);filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff);transform:rotate(9deg);z-index:3}
.tira{background:#fff;padding:12px 14px 8px;max-width:210px;margin-top:22px;transform:rotate(-1.5deg);position:relative;z-index:2}
.z{position:relative;background:#fff;max-width:1080px;margin:0 auto -8px;padding:28px 16px 26px;display:flex;flex-direction:column;gap:12px}
.z0{background:#dcff2e;transform:rotate(-1deg);z-index:4}.z1{transform:rotate(.8deg);z-index:3;background:radial-gradient(#d2d2d2 30%,#0000 33%) 0 0/7px 7px #fff}.z2{transform:rotate(-.6deg);z-index:2;background:repeating-linear-gradient(-45deg,#e3e3e3 0 3px,#fff 3px 11px)}.z3{background:#c9c9c9;transform:rotate(1deg);z-index:1}.z4{background:#101010;color:#fff;box-shadow:inset 0 0 0 100vw #2b2b2b;transform:rotate(-.6deg)}
.leg{display:flex;align-items:center;gap:14px;font-size:20px;min-height:48px;line-height:1.1;text-align:left}
.z .leg b{font-weight:400;font-size:74px;line-height:.9;background:#101010;color:#fff;padding:10px 12px 2px}
.z0 .leg b{font-family:'Alfa Slab One';transform:rotate(-7deg)}.z1 .leg b{font-family:Anton;background:#fff;color:#101010;box-shadow:0 0 0 4px #101010;transform:rotate(5deg)}.z2 .leg b{font-family:'Rubik Mono One';font-size:58px;transform:rotate(-3deg)}.z3 .leg b{background:#fff;color:#101010;transform:rotate(6deg)}.z4 .leg b{background:#fff;color:#101010;font-family:'Alfa Slab One';font-size:46px;transform:rotate(-10deg)}
.z .leg span{background:#fff;color:#101010;padding:7px 10px 3px}
.slot{gap:12px 12px;align-items:flex-end}
.it{width:98px;line-height:1.05;font-size:16px}
.it .art{filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(2px 4px 2px #0007)}
.it:nth-child(odd) .art{transform:rotate(-6deg)}.it:nth-child(even) .art{transform:rotate(5deg)}
.it b{display:inline-block;font-weight:400;background:#101010;color:#fff;padding:5px 6px 1px;margin-top:8px}
.z4 .it b{background:#fff;color:#101010}
.z0 .it{width:132px}.z0 .slot{row-gap:28px}
.it.mao b{background:#dcff2e;color:#101010}
.z.alvo .leg span,.levando .z:hover .leg span{background:#dcff2e}
.env{position:relative;max-width:760px;margin:60px auto 0;width:calc(100% - 32px);background:linear-gradient(#0000 0,#0000 0),#c8b08a;padding:76px 16px 26px}
.env::before{content:"";position:absolute;left:0;right:0;top:0;height:64px;background:#ad9468;clip-path:polygon(0 0,100% 0,50% 100%)}
.env .leg{position:relative;font-size:19px}
.env .slot{justify-content:center;margin-top:6px}
.par{max-width:1080px;margin:auto;padding:40px 16px;display:grid;gap:34px}
.fx{background:#fff;padding:32px 18px 26px;transform:rotate(-1deg)}
[data-ficha]{display:grid;grid-template-columns:110px 1fr;gap:18px;align-items:start}
.fo{background:radial-gradient(#101010 32%,#0000 36%) 0 0/7px 7px #dcff2e;padding:34px 12px 10px;transform:rotate(-4deg)}
h2{font:400 36px/1.02 'Alfa Slab One';margin-bottom:8px;text-wrap:balance}
dl{margin-top:10px}dl div{display:flex;gap:10px;border-top:2px dashed;padding:7px 0 3px}dt{width:52px;flex:none}dd{background:#dcff2e;padding:0 5px}
.cop{color:#fff}.cop p{max-width:44ch;margin-bottom:16px}.cop .bt{margin:0 8px 8px 0}.cop .b2{background:#dcff2e}
footer{color:#fff;max-width:1080px;margin:auto;padding:0 16px 20px}
@media(min-width:800px){.capa{min-height:620px}.cara{right:20px;bottom:60px;width:360px}.z{flex-direction:row;align-items:center;gap:34px;padding:38px 40px}.z .leg{width:300px;flex:none}.z .leg b{font-size:120px}.z2 .leg b{font-size:92px}.z4 .leg b{font-size:70px}.it{width:124px}.z0 .it{width:180px}.par{grid-template-columns:1.1fr 1fr;align-items:center}[data-ficha]{grid-template-columns:180px 1fr}.tira{max-width:320px}}`,
  })
}
