{
  const { slot, bt, TIERS, art, ITENS, humorDe, lista } = Lab
  const TIME = ['Seleção dos Craques', 'Titulares', 'Reservas de luxo', 'Várzea', 'Rebaixados']
  Lab.skin({
    id: 'figurinhas', nome: 'Figurinhas',
    ideia: 'Álbum de figurinhas. Cada tier é uma seleção com vagas numeradas, e a de S vem brilhante.',
    cores: ['#0b3fa8', '#ffcc00', '#10a35a'],
    fontes: 'family=Saira+Condensed:wght@500;700;900&family=Saira+Extra+Condensed:wght@800;900',
    html: () => `
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir álbum')}${bt('nova', 'Novo')}</nav></header>
<div class="capa"><h1>Comida de festa e de rua</h1><p id="faltam"></p></div>
<section class="pacote" data-t="5"><button type="button" class="leg">Pacotinho <span>toque numa figurinha e cole numa seleção</span></button>${slot(5)}</section>
<div class="album">
  ${TIERS.slice(0, 5).map((t, i) => `<section class="pag g${i}" data-t="${i}"><button type="button" class="leg"><svg viewBox="0 0 60 68"><path d="M4 6c16 4 36 4 52 0 3 28-2 48-26 60C6 54 1 34 4 6z" fill="var(--t)" stroke="#fff" stroke-width="4"/><path d="M30 9c9 0 18-1 26-3 3 28-2 48-26 60z" fill="#0002"/><text x="30" y="46" text-anchor="middle">${t.l}</text></svg><span>${TIME[i]}<small>${t.n}</small></span></button>${slot(i)}</section>`).join('')}
</div>
<div class="fim"><section class="verso"><p>Verso da figurinha</p><div data-ficha></div></section>
<section class="troca"><h2>Tem repetida?</h2><p>Mande o álbum inteiro num arquivo .tierlist e quem receber abre igual, com imagens e notas. Também sai em PNG, JPG e WebP.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    item: (id, t, n) => `<i>${TIERS[t].l || 'T'}${n + 1}</i><span class="foto">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}</b><em>${ITENS[id].nota}</em>`,
    resto: (t, n) => t === 5 ? (n ? '' : '<p class="ok">Pacotinho vazio. Álbum completo!</p>') : Array.from({ length: n ? (3 - n % 3) % 3 : 3 }, (_, k) => `<span class="vaga">${TIERS[t].l}${n + k + 1}</span>`).join(''),
    ficha: id => `<h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${Lab.dados(id)}${Lab.fotos(id)}`,
    depois: app => { const f = lista(5).length; app.querySelector('#faltam').textContent = f ? `${12 - f} coladas, ${f === 1 ? 'falta 1' : `faltam ${f}`}` : '12 coladas. Completou!' },
    css: `
body{background:#0b3fa8;color:#0c1c44;font:500 18px/1.35 'Saira Condensed',sans-serif}
.s-figurinhas{background:linear-gradient(115deg,#0000 0 62%,#0f4bc4 62% 74%,#0000 74%),#0b3fa8}
.s-figurinhas .art{--ln:#0c1c44;--lw:3}
header{display:flex;justify-content:space-between;align-items:center;max-width:1160px;margin:auto;padding:12px 16px}
.logo{font:900 38px/1 'Saira Extra Condensed';color:#fff;transform:skewX(-8deg)}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:0 18px;background:#fff;border-radius:6px;font-weight:700;font-size:18px}
.bt:active{opacity:.8}
.capa{max-width:1160px;margin:auto;padding:14px 16px 18px;color:#fff}
h1{font:900 clamp(58px,17vw,150px)/.82 'Saira Extra Condensed';color:#ffcc00;transform:skewX(-6deg);transform-origin:0 100%;letter-spacing:-.01em;max-width:7.2em;text-wrap:balance}
.capa p{font-size:21px;font-weight:700;margin-top:14px}
.pacote{max-width:1128px;margin:0 auto 26px;width:calc(100% - 32px);background:#e02a3c;padding:26px 14px;position:relative;color:#fff;background-image:linear-gradient(100deg,#0000 30%,#ff6a78 30% 36%,#0000 36% 42%,#ff6a78 42% 44%,#0000 44%);--z:10px;clip-path:polygon(0 8px,2% 0,4% 8px,6% 0,8% 8px,10% 0,12% 8px,14% 0,16% 8px,18% 0,20% 8px,22% 0,24% 8px,26% 0,28% 8px,30% 0,32% 8px,34% 0,36% 8px,38% 0,40% 8px,42% 0,44% 8px,46% 0,48% 8px,50% 0,52% 8px,54% 0,56% 8px,58% 0,60% 8px,62% 0,64% 8px,66% 0,68% 8px,70% 0,72% 8px,74% 0,76% 8px,78% 0,80% 8px,82% 0,84% 8px,86% 0,88% 8px,90% 0,92% 8px,94% 0,96% 8px,98% 0,100% 8px,100% 100%,0 100%)}
.pacote .leg{font:900 34px/1 'Saira Extra Condensed';min-height:44px;margin-bottom:10px}
.pacote .leg span{font:500 17px/1.2 'Saira Condensed';display:block;margin-top:2px}
.pacote .it:nth-child(odd){transform:rotate(-3deg)}.pacote .it:nth-child(even){transform:rotate(2deg)}
.album{max-width:1160px;margin:auto;display:grid;background:#fff}
.pag{padding:18px 14px 22px;background:#fff;--t:#0b3fa8;position:relative}
.pag+.pag{border-top:2px solid #d9e0f0}
.g0{--t:#e6a800;background:linear-gradient(160deg,#fff6d2,#fff)}.g1{--t:#10a35a}.g2{--t:#0b7fd1}.g3{--t:#e0662a}.g4{--t:#6d7793}
.pag .leg{display:flex;align-items:center;gap:12px;width:100%;font:900 32px/.95 'Saira Extra Condensed';margin-bottom:14px;color:#0c1c44}
.pag .leg svg{width:52px;flex:none}.pag text{font:900 40px 'Saira Extra Condensed';fill:#fff}
.pag small{display:block;font:500 17px/1.2 'Saira Condensed'}
.pag.alvo,.levando .pag:hover{background:#e6f0ff}
.slot{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px 10px}
.pacote .slot{grid-template-columns:repeat(auto-fill,minmax(94px,1fr));gap:12px 8px}
.it{background:#fff;padding:5px;box-shadow:0 1px 0 #0003,0 3px 8px #0003;border-radius:5px;display:grid;grid-template-columns:1fr auto;text-align:left;color:#0c1c44;align-content:start}
.foto{grid-column:span 2;background:linear-gradient(#bfe0ff,#e9f5ff 60%,#7cc98f 60%);padding:18px 12px 6px;border-radius:3px;overflow:hidden}
.g0 .it{background:conic-gradient(from 40deg at 30% 30%,#ffe27a,#fff7cf,#ffc21a,#ffe9a0,#f3a800,#fff2b8,#ffe27a)}
.g0 .foto{background:conic-gradient(from 10deg at 50% 60%,#a7f0ff,#ffd1f3,#fff3a6,#b8ffcf,#a7c8ff,#ffd1f3,#a7f0ff)}
.g1 .foto{background:linear-gradient(#d5f5b8 60%,#34b06d 60%)}.g3 .foto{background:linear-gradient(#ffe0c4 60%,#d59a62 60%)}.g4 .foto{background:linear-gradient(#dde1ea 60%,#a4acbf 60%)}
.it i{position:absolute;left:9px;top:8px;font:700 15px/1 'Saira Condensed';font-style:normal;background:#fff;border-radius:3px;padding:2px 4px;z-index:1}
.it b{font:700 16px/1.05 'Saira Condensed';padding:5px 0 2px 2px;align-self:center}
.it em{font:900 21px/1 'Saira Extra Condensed';padding:5px 2px 0 4px;color:#b3261e}
.it.mao{transform:rotate(-5deg) scale(1.06)!important;z-index:3}
.vaga{border:2px dashed #9fb0d6;border-radius:5px;min-height:128px;display:grid;place-items:center;font:900 30px 'Saira Extra Condensed';color:#5c70a0;background:#eef3fc}
.ok{grid-column:1/-1;font-weight:700}
.fim{max-width:1160px;margin:auto;padding:28px 16px;display:grid;gap:24px;color:#fff}
.verso{background:#ece6d6;color:#0c1c44;border-radius:8px;padding:18px;box-shadow:0 0 0 8px #fff,0 10px 24px #0005;max-width:520px;margin:8px}
.verso>p{font-weight:700;color:#4b5a80;border-bottom:2px solid;margin-bottom:12px}
h2{font:900 42px/.95 'Saira Extra Condensed';margin-bottom:8px}
dl{margin:12px 0}dl div{display:flex;justify-content:space-between;border-top:1px solid #0c1c4455;padding:5px 0}dd{font-weight:700}
.fotos{display:flex;gap:8px}.fotos span{flex:1;background:#fff;padding:14px 10px 6px;border-radius:4px}
.troca{align-self:center}.troca p{max-width:36em;margin-bottom:14px}.troca .bt{color:#0c1c44;margin:0 8px 8px 0}.troca .b2{background:#ffcc00}
footer{color:#fff;max-width:1160px;margin:auto;padding:0 16px 20px}
@media(min-width:800px){.album{grid-template-columns:1fr 1fr;border-radius:10px;overflow:hidden;background:linear-gradient(90deg,#fff 47%,#d5dcea 50%,#fff 53%)}.pag{padding:26px 28px;background:none}.g0{grid-column:span 2;background:linear-gradient(160deg,#fff0b0,#fff8)}.pag+.pag{border-top:0}.slot{grid-template-columns:repeat(auto-fill,minmax(118px,1fr))}.g0 .slot{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.fim{grid-template-columns:1fr 1fr;gap:50px}.vaga{min-height:150px}}`,
  })
}
