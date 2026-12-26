{
  const { slot, bt, TIERS, art, ITENS, humorDe } = Lab
  const CARIMBO = ['Aprovado', 'Com ressalva', 'Em análise', 'Pendente', 'Arquivado']
  Lab.skin({
    id: 'fichario', nome: 'Fichário',
    ideia: 'Pastas de papel com aba. Ao rolar, uma encosta na outra, e a lista é literalmente um arquivo.',
    cores: ['#efcf8f', '#34524b', '#d43c2e'],
    fontes: 'family=IBM+Plex+Sans+Condensed:wght@400;600;700&family=Cutive+Mono',
    html: () => `
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova pasta')}</nav></header>
<div class="etq"><p>Assunto</p><h1>Comida de festa e de rua</h1><p class="ln">Toque numa ficha e depois na aba da pasta.</p></div>
<section class="bandeja" data-t="5"><button type="button" class="leg">Entrada: para classificar</button>${slot(5)}</section>
<div class="pilha">${TIERS.slice(0, 5).map((t, i) => `<section class="p p${i}" data-t="${i}" style="--k:${i}"><button type="button" class="leg"><b>${t.l}</b>${t.n}</button><div class="corpo"><span class="car">${CARIMBO[i]}</span>${slot(i)}</div></section>`).join('')}
<section class="p ult" style="--k:5"><div class="corpo"><div data-ficha></div></div></section></div>
<section class="gav"><i class="pux"></i><h2>comida-de-festa.tierlist</h2><p>É isto que você baixa: um arquivo só, com as imagens, as notas e as cores dentro. Guarde na sua pasta, mande por mensagem, abra de novo quando quiser.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t) => `<span class="ft">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}</b><em>${ITENS[id].nota}</em>`,
    ficha: id => `<div class="cart"><svg class="clip" viewBox="0 0 30 70"><path d="M8 18v34a7 7 0 0 0 14 0V14a10 10 0 0 0-20 0v40" fill="none" stroke="#7b8790" stroke-width="3.400" stroke-linecap="round"/></svg><div class="ft">${art(id, humorDe(id))}</div><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p></div>${Lab.dados(id)}</div>`,
    css: `
body{background:#34524b;color:#26221c;font:400 18px/1.4 'IBM Plex Sans Condensed',sans-serif}
.s-fichario .art{--ln:#26221c;--lw:2.8}
header,.etq,.bandeja,.pilha,.gav,footer{max-width:900px;margin-inline:auto}
header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;color:#fff}
.logo{font-weight:700;font-size:28px;letter-spacing:-.02em}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:0 18px;background:#f7f3e6;color:#26221c;font-weight:600;border-radius:4px}
.bt:active{background:#e1d8bd}
.etq{background:#fffdf4;margin-inline:16px;padding:14px 18px 16px;border:9px solid #8d979b;border-radius:8px;box-shadow:inset 0 3px 5px #0004,0 6px 14px #0004}
.etq p{font-size:16px}
h1{font:400 clamp(39px,10.800vw,74px)/1.02 'Cutive Mono',monospace;letter-spacing:-.07em;-webkit-text-stroke:.6px;border-bottom:2px solid #7fa3c9;padding-bottom:8px;margin-bottom:8px;text-wrap:balance}
.bandeja{margin:30px 16px 46px;position:relative;padding:12px 10px 16px;border:5px solid #1b2e29;border-top:0;border-radius:0 0 12px 12px;background:repeating-linear-gradient(90deg,#1b2e29 0 4px,#0000 4px 26px)}
.bandeja .leg{background:#1b2e29;color:#fff;padding:0 14px;font-weight:600;min-height:44px;border-radius:4px}
.bandeja .slot{justify-content:center;margin-top:12px}
.pilha{padding:0 6px;filter:drop-shadow(0 -2px 6px #0003)}
.p{position:sticky;top:calc(var(--k)*44px);--c:#efcf8f;padding-top:48px}.p+.p{margin-top:-58px}
.p0{--c:#f3c04b}.p1{--c:#f0a58c}.p2{--c:#a9cbb0}.p3{--c:#a8c4e0}.p4{--c:#d6cbb8}
.p .leg{position:absolute;top:0;left:calc(var(--k)*17.500%);width:29%;height:50px;background:var(--c);border-radius:12px 12px 0 0;font-weight:600;font-size:16px;line-height:1.02;display:flex;align-items:center;gap:7px;padding:4px 8px 0 11px;box-shadow:inset 0 2px 0 #fff8,inset 2px 0 0 #fff4}
.leg b{font-size:31px;line-height:1;font-weight:700}
.p .corpo{position:relative;background:var(--c);border-radius:10px 10px 0 0;padding:20px 14px 98px;min-height:264px;box-shadow:inset 0 2px 0 #fff8,0 -5px 10px -4px #0004}
.p0 .corpo{border-top-left-radius:0}
.p.alvo .corpo,.p.alvo .leg,.levando .p:hover .leg,.levando .p:hover .corpo{filter:brightness(1.08)}
.car{position:absolute;right:14px;bottom:70px;font:400 23px/1 'Cutive Mono';letter-spacing:-.05em;color:#b3261e;border:3px double;padding:6px 10px;transform:rotate(-7deg);border-radius:4px}
.p1 .car,.p2 .car{color:#1d3f74}.p3 .car{color:#7a2d12}
.slot{gap:12px 8px}
.it{width:100px;background:#fffdf4;padding:8px 8px 6px;text-align:left;display:grid;grid-template-columns:1fr auto;box-shadow:0 2px 5px #0004;border-radius:3px;background-image:linear-gradient(#0000 calc(100% - 2px),#e79a90 0);background-size:100% 92px;background-repeat:no-repeat}
.ft{grid-column:span 2;height:84px;padding:24px 10px 0;display:grid;justify-items:center}
.ft .art{width:58px}
.it b{font-weight:600;font-size:16px;line-height:1.05;padding-top:6px;grid-column:span 2}.it em{position:absolute;right:7px;top:7px;font:400 19px/1 'Cutive Mono';letter-spacing:-.08em;color:#b3261e}
.it:nth-child(even){transform:rotate(1.6deg)}.it:nth-child(3n){transform:rotate(-1.8deg)}
.it.mao{background-color:#ffe98a;transform:translateY(-10px)}
.ult{--c:#efcf8f;padding-top:0}
.ult .corpo{padding:44px 16px 46px}
.cart{position:relative;background:#fffdf4;padding:26px 18px 16px;display:grid;grid-template-columns:104px 1fr;gap:12px 16px;box-shadow:0 3px 8px #0004;background-image:repeating-linear-gradient(#0000 0 27px,#c5d8ea 27px 28px)}
.cart .ft{grid-column:1;height:auto;padding:22px 0 0}.cart .art{width:100%}
.clip{position:absolute;width:26px;top:-16px;right:34px}
h2{font:400 32px/1.05 'Cutive Mono';letter-spacing:-.07em;margin-bottom:6px;overflow-wrap:anywhere}
.cart dl{grid-column:span 2;display:flex;flex-wrap:wrap;gap:4px 28px}dt{font-size:16px}dd{font-weight:700;font-size:21px;line-height:1.1}
.gav{position:relative;background:linear-gradient(#a8b1b4,#8a9599);padding:74px 20px 26px;margin-top:-6px;border-top:3px solid #dfe5e6;box-shadow:0 10px 0 #5d686c,0 14px 0 #1b2e29}
.pux{position:absolute;top:22px;left:50%;width:130px;height:30px;margin-left:-65px;border-radius:0 0 18px 18px;background:linear-gradient(#4f5a5e,#d8dfe1);box-shadow:0 3px 0 #59656a}
.gav p{max-width:52ch;margin-bottom:14px}.gav .bt{margin:0 8px 8px 0}.gav .b2{background:#b3261e;color:#fff}
footer{color:#fff;padding:32px 16px 16px}
@media(min-width:932px){.etq,.bandeja{margin-inline:auto}.p .leg{font-size:20px;left:calc(var(--k)*19%);width:23%}.it{width:130px}.ft .art{width:74px}.ft{height:102px}.it{background-size:100% 110px}.cart{grid-template-columns:200px 1fr;padding:34px 34px 24px}.slot{gap:16px 20px}.p .corpo{padding:28px 28px 104px;min-height:300px}}`,
  })
}
