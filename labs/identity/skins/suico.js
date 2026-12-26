{
  const { slot, bt, TIERS, ITENS } = Lab
  Lab.skin({
    id: 'suico', nome: 'Suíço',
    ideia: 'Só letra, sem desenho. O tamanho do nome é a posição: S grita, D sussurra.',
    cores: ['#ff4326', '#000000', '#ffffff'],
    fontes: 'family=Archivo:wdth,wght@62..125,400..900',
    html: () => `
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
<div class="sabcd" aria-hidden="true">${'SABCD'.split('').map((l, i) => `<b class="x${i}">${l}</b>`).join('')}</div>
<div class="intro"><h1>Comida de festa e de rua</h1><p>Toque num nome e depois numa letra. Quanto mais alto na lista, maior ele fica.</p></div>
<div class="tab">${TIERS.slice(0, 5).map((t, i) => `<section class="f f${i}" data-t="${i}"><button type="button" class="leg" aria-label="Tier ${t.l}">${t.l}</button><div><p>${t.n}</p>${slot(i)}</div></section>`).join('')}</div>
<section class="idx" data-t="5"><button type="button" class="leg">Fora da lista, por enquanto</button>${slot(5)}</section>
<section class="fic"><div data-ficha></div></section>
<section class="arq"><h2>Um arquivo, a lista inteira.</h2><div><p>O .tierlist guarda imagens, notas e campos. Mande para alguém e ela abre exatamente igual. Também sai em PNG, JPG e WebP.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</div></section>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: id => `<b>${ITENS[id].nome}</b><em>${ITENS[id].nota}</em>`,
    ficha: id => `<p class="gr">${ITENS[id].nota}</p><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${Lab.dados(id)}</div>`,
    css: `
body{background:#ff4326;color:#000;font:450 17px/1.4 Archivo,sans-serif}
header,.sabcd,.intro,.tab,.idx,.fic,.arq,footer{padding-inline:max(16px,calc(50vw - 600px))}
header{display:flex;justify-content:space-between;align-items:center;padding-block:10px}
.logo{font-size:22px;font-weight:800;letter-spacing:-.03em}
nav{display:flex;gap:20px}
.bt{min-height:46px;min-width:44px;font-weight:650;border-bottom:3px solid}
.sabcd{display:flex;align-items:baseline;justify-content:space-between;border-top:10px solid;margin-inline:max(16px,calc(50vw - 600px));padding:0!important;font-variation-settings:'wdth' 112,'wght' 850;letter-spacing:-.05em;overflow:hidden}
.sabcd b{line-height:.79;margin-left:-.05em;padding-top:.04em}
.x0{font-size:min(56vw,680px)}.x1{font-size:min(33vw,400px)}.x2{font-size:min(20vw,240px)}.x3{font-size:min(12vw,144px)}.x4{font-size:min(7vw,86px)}
.intro{padding-block:26px 34px;display:grid;gap:12px}
h1,h2{font-weight:800;font-size:clamp(34px,8.6vw,64px);line-height:.98;letter-spacing:-.035em;text-wrap:balance}
.intro p{max-width:34ch;font-size:18px}
.f{display:grid;grid-template-columns:clamp(56px,16vw,220px) 1fr;border-top:4px solid;padding:10px 0 22px;--s:60px}
.f .leg{font-size:var(--s);font-weight:850;line-height:1;min-width:44px;min-height:44px;align-self:start;text-align:left;margin-left:-.05em}
.f p{font-size:15px;font-weight:600;margin-bottom:4px}
.f0{--s:clamp(56px,15.500vw,190px)}.f1{--s:clamp(38px,10.500vw,112px)}.f2{--s:clamp(28px,7.600vw,68px)}.f3{--s:clamp(21px,5.600vw,40px)}.f4{--s:17px}
.f0 .leg{margin-top:20px}
.slot{display:block;min-height:44px}
.f .it{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;width:100%;text-align:left;font-size:var(--s);line-height:.96;letter-spacing:-.045em;font-variation-settings:'wdth' 84;padding:2px 0}
.it b{font-weight:800;overflow-wrap:anywhere}
.it em{font-style:normal;font-size:17px;line-height:1.3;font-weight:600;letter-spacing:0;font-variation-settings:'wdth' 100;padding-top:.3em}
.f3 .it,.f4 .it{align-items:center;letter-spacing:-.02em}.f3 .it em,.f4 .it em{padding:0}.f4 .it b{font-weight:600}
.it.mao{color:#fff}
.f.alvo,.levando .f:hover{background:#0001}.levando .leg{color:#fff}
.vazio::after{content:"Ninguém chegou aqui.";font-size:17px}
.idx{background:#000;color:#fff;padding-block:22px 30px;margin-top:10px}
.idx .leg{font-size:26px;font-weight:800;letter-spacing:-.03em;min-height:48px}
.idx .slot{columns:2 150px;column-gap:20px;border-top:4px solid;padding-top:6px}
.idx .it{display:flex;width:100%;justify-content:space-between;align-items:center;font-size:20px;border-bottom:1px solid #fff6;letter-spacing:-.02em}.idx .it b{font-weight:600}
.idx .it.mao{color:#ff4326}
.fic{background:#fff;padding-block:26px 34px}
[data-ficha]{display:grid;gap:10px}
.gr{font-weight:850;font-size:min(56vw,460px);line-height:.8;letter-spacing:-.08em;margin-left:-.05em;padding:.04em 0 .1em}
.fic h2{margin-bottom:8px}
dl{border-top:4px solid;margin-top:18px}dl div{display:grid;grid-template-columns:90px 1fr;border-bottom:1px solid;padding:7px 0}dd{font-weight:700}
.arq{padding-block:34px 28px;display:grid;gap:14px}.arq p{max-width:46ch;margin-bottom:8px}.arq .bt{margin-right:22px}
footer{border-top:0;padding-block:12px 20px;font-size:15px}
@media(min-width:800px){.f{grid-template-columns:220px 1fr}.f0 .leg{margin-top:26px}.intro,.arq{grid-template-columns:1fr 1fr;align-items:end}[data-ficha]{grid-template-columns:1.3fr 1fr;align-items:end}.idx .it{font-size:26px}}`,
  })
}
