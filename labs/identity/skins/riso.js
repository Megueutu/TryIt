{
  const { slot, bt, TIERS, art, ITENS, humorDe } = Lab
  const FORMA = [
    '<circle cx="100" cy="100" r="96"/>',
    '<path d="M6 196V100a94 94 0 0 1 188 0v96z"/>',
    '<rect x="8" y="8" width="184" height="184"/>',
    '<path d="M100 6l98 186H2z"/>',
    '<path d="M0 60q25-40 50 0t50 0 50 0 50 0v110q-25 40-50 0t-50 0-50 0-50 0z"/>',
  ]
  Lab.skin({
    id: 'riso', nome: 'Riso',
    ideia: 'Impressão em duas tintas, rosa e azul, que se misturam onde encostam. Formas enormes, papel cru.',
    cores: ['#ff4f9a', '#0b5fd0', '#f4f0e4'],
    fontes: 'family=Dela+Gothic+One&family=Work+Sans:wght@500;700',
    html: () => `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><pattern id="pt" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="4" cy="4" r="2.700" fill="#0b5fd0"/></pattern><pattern id="pr" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="3.500" cy="3.500" r="2.500" fill="#ff4f9a"/></pattern></svg>
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
<div class="capa"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="150" cy="190" r="176" fill="#ff4f9a"/><circle cx="286" cy="70" r="92" fill="url(#pt)" class="mx"/><path d="M300 0h140v120a70 70 0 0 1-140 0z" fill="#0b5fd0" class="mx"/></svg><h1>Comida de festa e de rua</h1></div>
${TIERS.slice(0, 5).map((t, i) => `<section class="r r${i}" data-t="${i}"><svg class="fo" viewBox="0 0 200 200" aria-hidden="true"><g fill="${i % 2 ? '#0b5fd0' : '#ff4f9a'}">${FORMA[i]}</g><g class="mx" fill="url(#${i % 2 ? 'pr' : 'pt'})" transform="translate(${i % 2 ? -22 : 24} 26)">${FORMA[i]}</g></svg><button type="button" class="leg"><b>${t.l}</b><span>${t.n}</span></button>${slot(i)}</section>`).join('')}
<section class="r sobra" data-t="5"><button type="button" class="leg"><span>Sobras de papel, ainda sem tier</span></button>${slot(5)}</section>
<div class="par"><section class="fi"><div data-ficha></div></section>
<section class="ar"><h2>Imprima à vontade</h2><p>A lista inteira cabe num arquivo .tierlist, com imagens e notas. Quem receber abre igual. Para postar, baixe em PNG, JPG ou WebP.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t) => `<span class="ap">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}</b>`,
    ficha: id => `<div class="g">${art(id, humorDe(id))}</div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${Lab.dados(id)}`,
    css: `
body{background:#f4f0e4;color:#16226b;font:500 17px/1.4 'Work Sans',sans-serif}
.s-riso .art{--ln:#16226b;--lw:3.4;--a:#ff8fbe;--b:#0b5fd0;--c:#f4f0e4;--f:#16226b}
.s-riso .a-brigadeiro,.s-riso .a-guarana{--a:#0b5fd0;--b:#ff8fbe;--f:#fff}.s-riso .a-tapioca,.s-riso .a-queijo{--a:#fffdf6;--b:#ff8fbe;--c:#ff8fbe}.s-riso .a-picole{--a:#ff4f9a;--b:#f4f0e4}.s-riso .a-cana{--b:#f4f0e4;--c:#0b5fd0}
.s-riso .coroa{fill:#ff4f9a}
.mx{mix-blend-mode:multiply}
header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;max-width:1160px;margin:auto}
.logo{font:400 26px/1 'Dela Gothic One';color:#0b5fd0;text-shadow:2px 2px 0 #ff4f9a99}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:0 18px;border-radius:99px;background:#0b5fd0;color:#fff;font-weight:700}
.bt:active{background:#16226b}
.capa{position:relative;height:clamp(430px,48vw,640px);overflow:hidden}
.capa svg{position:absolute;inset:0;width:100%;height:100%}
h1{position:absolute;left:max(16px,calc(50vw - 564px));right:16px;bottom:18px;font:400 clamp(50px,13.800vw,132px)/.92 'Dela Gothic One';letter-spacing:-.03em;color:#16226b;max-width:7em;text-wrap:balance}
.r{position:relative;max-width:1160px;margin:auto;padding:34px 16px 30px;min-height:350px;display:flex;flex-direction:column;justify-content:space-between}
.fo{position:absolute;width:300px;height:300px;top:14px;left:-70px;overflow:visible}
.r:nth-of-type(even) .fo{left:auto;right:-70px}
.leg{position:relative;display:flex;align-items:flex-end;gap:12px;font:400 25px/1.05 'Dela Gothic One';color:#16226b;min-height:48px}
.leg b{font-size:150px;line-height:.86;font-weight:400;letter-spacing:-.05em;color:#fff}
.leg span{padding:6px 12px 8px;max-width:8em;text-align:left;background:#f4f0e4}
.r:nth-of-type(even) .leg{flex-direction:row-reverse;align-self:flex-end}.r:nth-of-type(even) .leg span{text-align:right}
.slot{position:relative;gap:12px;margin-top:18px}
.r:nth-of-type(odd) .slot{justify-content:flex-end}
.it{width:104px;font-weight:700;line-height:1.05;font-size:16px}
.ap{display:block;background:#f4f0e4;border-radius:50%;padding:22px 18px 14px;margin-bottom:6px}
.it b{background:#f4f0e4;padding:2px 8px;border-radius:99px;display:inline-block}
.r0 .it{width:132px}
.it.mao .ap{background:#ff4f9a}
.r.alvo .fo,.levando .r:hover .fo{transform:scale(1.06)}
.fo{transition:transform .25s}
.sobra{min-height:0;background:#0b5fd0;max-width:none;padding-inline:max(16px,calc(50vw - 564px));margin-top:20px}
.r.sobra .leg{align-self:flex-start;color:#fff;font-size:28px}.r.sobra .leg span{max-width:none;padding:0;background:none;text-align:left}.r.sobra .slot{justify-content:flex-start}
.par{max-width:1160px;margin:auto;padding:46px 16px 24px;display:grid;gap:44px}
.g{width:230px;padding:52px 46px 34px;border-radius:50%;background:radial-gradient(#ff4f9a 42%,#0000 45%) 0 0/9px 9px;margin-bottom:14px}
h2{font:400 clamp(34px,9vw,54px)/.98 'Dela Gothic One';letter-spacing:-.02em;margin-bottom:10px;text-wrap:balance}
dl{display:flex;flex-wrap:wrap;gap:6px 28px;margin-top:14px}dt{font-size:15px}dd{font:400 21px/1.15 'Dela Gothic One';color:#0b5fd0}
.ar p{max-width:42ch;margin-bottom:16px}.ar .bt{margin:0 8px 8px 0}.ar .b2{background:#ff4f9a;color:#16226b}
footer{max-width:1160px;margin:auto;padding:0 16px 20px}
@media(min-width:800px){.r{min-height:400px;flex-direction:row;align-items:center}.fo{width:420px;height:420px;top:-10px;left:-20px}.r:nth-of-type(even) .fo{right:-20px}.r:nth-of-type(even){flex-direction:row-reverse}.r .leg,.r:nth-of-type(even) .leg{align-self:center;margin-inline:30px}.leg b{font-size:270px}.leg span{font-size:36px}.slot{gap:22px;max-width:600px;margin:0}.it{width:140px;font-size:18px}.r0 .it{width:200px}.r.sobra{display:block;min-height:0}.r.sobra .leg{margin:0}.r.sobra .slot{margin-top:18px;max-width:none}.par{grid-template-columns:1fr 1fr;align-items:end}}`,
  })
}
