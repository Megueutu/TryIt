{
  const FALA = ['Já era de se esperar.', 'Perdi por um décimo!', 'Tá bom, né?', 'Eu rendo mais quente.', 'Vocês vão se arrepender.']
  const { slot, bt, art, TIERS, lista, ITENS, dados } = Lab
  Lab.skin({
    id: 'gibi', nome: 'Gibi', pernas: true,
    ideia: 'Uma página de quadrinhos. Cada tier é uma cena, e os itens reclamam da posição.',
    cores: ['#ffd83d', '#e8392e', '#58c4ef'],
    fontes: 'family=Titan+One&family=Comic+Neue:wght@400;700',
    html: () => `
<header><b class="logo">TierIt</b><span>Edição 1, festa e rua</span><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
<div class="pg">
  <section class="q capa"><h1>Comida de festa e de rua</h1><p class="balao">Eu sou S e não discuto.</p><div class="cena" id="cena"></div></section>
  ${TIERS.slice(0, 5).map((t, i) => `<section class="q t${i}" data-t="${i}"><button type="button" class="leg"><b>${t.l}</b>${t.n}</button><p class="balao" data-fala="${i}"></p>${slot(i)}</section>`).join('')}
  <section class="q banco" data-t="5"><button type="button" class="leg">Enquanto isso, no banco…</button>${slot(5)}<i class="assento"></i></section>
  <section class="q quem"><p class="leg">Quem é quem</p><div data-ficha></div></section>
  <section class="q fim"><div><h2>Continua no próximo arquivo</h2><p>A lista inteira cabe num .tierlist, com imagens e notas. Mande para alguém e ela abre igual. Ou baixe a página como imagem.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</div><div class="ola">${art('pastel', 1, true)}</div></section>
</div>
<footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>`,
    ficha: id => `<div class="rt">${art(id, Lab.humorDe(id), true)}</div><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${dados(id)}</div>`,
    depois: app => {
      app.querySelectorAll('[data-fala]').forEach(p => { const l = lista(+p.dataset.fala); p.textContent = l.length ? FALA[p.dataset.fala] : 'Tem alguém aí?' })
      const s = [...lista(0), ...lista(1), ...lista(2)]
      app.querySelector('#cena').innerHTML = [s[1], s[0], s[2]].filter(Boolean).map((id, n) => `<div class="p${n}">${art(id, n === 1 ? 0 : n ? 3 : 1, true)}</div>`).join('')
    },
    css: `
body{background:#e8392e;color:#17120f;font:700 16px/1.4 'Comic Neue',cursive}
.s-gibi .art{--ln:#17120f;--lw:3.4}
header{max-width:1180px;margin:auto;padding:14px 16px 10px;display:flex;align-items:center;gap:6px 16px;flex-wrap:wrap;color:#fff}
.logo{font:400 44px/1 'Titan One',sans-serif;color:#ffd83d;text-shadow:-2px -2px 0 #17120f,2px -2px 0 #17120f,-2px 2px 0 #17120f,2px 2px 0 #17120f,0 3px 0 #17120f,3px 5px 0 #17120f;transform:rotate(-3deg)}
header span{flex:1;display:none}nav{margin-left:auto}
nav{display:flex;gap:8px}
.bt{height:44px;padding:0 16px;border:3px solid #17120f;border-radius:12px;background:#fff;color:#17120f;font-weight:700}
.bt:active{transform:translate(2px,2px)}
.pg{max-width:1180px;margin:auto;background:#fff;padding:12px;display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.q{position:relative;border:4px solid #17120f;overflow:hidden;grid-column:span 2;padding:12px;min-height:200px;display:flex;flex-direction:column}
.q.alvo,.levando .q[data-t]:hover{outline:5px solid #e8392e;outline-offset:-9px}
.leg{align-self:flex-start;background:#fff3b0;border:3px solid #17120f;padding:6px 12px;min-height:44px;margin:-12px 0 0 -12px;border-width:0 3px 3px 0;display:flex;align-items:center;gap:10px;font-weight:700;position:relative;z-index:2}
.leg b{font:400 32px/1 'Titan One'}
.balao{position:relative;background:#fff;border:3px solid #17120f;border-radius:24px;padding:8px 16px;width:fit-content;max-width:210px;z-index:2;line-height:1.2}
.balao::after{content:"";position:absolute;left:26px;bottom:-13px;width:18px;height:18px;background:#fff;border:solid #17120f;border-width:0 3px 3px 0;transform:skewX(28deg) rotate(35deg)}
.slot{gap:16px 14px;align-items:flex-end;margin-top:auto;padding-top:20px;position:relative;z-index:1}
.it{width:86px;font-weight:700;line-height:1.1;font-size:15px}
.it b{display:block;margin-top:2px;background:#fff;border:2px solid #17120f;border-radius:7px;padding:2px 3px}
.it.mao .art{animation:pula .5s infinite alternate}
@keyframes pula{to{transform:translateY(-10px)}}
.capa{min-height:440px;background:repeating-conic-gradient(from 3deg at 50% 78%,#58c4ef 0 9deg,#7fd6f7 9deg 18deg)}
.capa::after{content:"";position:absolute;inset:auto -10% -90px;height:190px;border-radius:50%;background:#7cc84a;border:4px solid #17120f}
.capa h1{font:400 clamp(38px,11vw,64px)/.98 'Titan One';color:#fff;text-shadow:-3px -3px 0 #17120f,3px -3px 0 #17120f,-3px 3px 0 #17120f,3px 3px 0 #17120f,0 4px 0 #17120f,0 7px 0 #17120f;max-width:9.5em;position:relative;z-index:2;text-wrap:balance}
.capa .balao{position:absolute;right:16px;bottom:236px;max-width:150px}
.capa .balao::after{left:20px}
.cena{position:absolute;inset:auto 0 26px;display:flex;justify-content:center;align-items:flex-end;z-index:1}
.cena div{width:27%;max-width:180px}.cena .p1{width:48%;max-width:210px;margin:0 -5%;z-index:1}
.t0{background:repeating-conic-gradient(from 0deg at 50% 60%,#ffd83d 0 10deg,#ffe777 10deg 20deg);min-height:290px}
.t0 .it{width:118px}.t0 .slot{row-gap:28px}.t0 .balao,.t1 .balao,.t2 .balao{position:absolute;top:12px;right:12px}
.t0 .balao{top:52px}
.t1{background:#fff radial-gradient(#ff9bb0 32%,#0000 34%) 0 0/14px 14px;background-color:#ffd3dc}
.t2{background:#bfe8a0}
.t2::before{content:"";position:absolute;inset:auto 0 0;height:64px;background:#7cc84a;border-top:4px solid #17120f}
.t3,.t4{grid-column:span 1;min-height:250px}
.t3 .leg,.t4 .leg{margin-right:-12px}
.t3 .balao,.t4 .balao{margin-top:12px;font-size:15px;padding:6px 12px}
.t3{background:linear-gradient(#ffb36b 70%,#d97a35 70%)}
.t4{background:repeating-linear-gradient(104deg,#0000 0 13px,#a9b9e6 13px 15px) #5f74b8}
.banco{background:linear-gradient(#cfe9f7 72%,#e0c08a 72%)}
.banco .slot{padding-bottom:4px;justify-content:center}
.assento{position:absolute;left:4%;right:4%;bottom:42px;height:20px;background:#b56a35;border:4px solid #17120f;border-radius:5px}
.assento::before,.assento::after{content:"";position:absolute;top:16px;width:18px;height:50px;background:#8d4d22;border:4px solid #17120f;left:8%}.assento::after{left:auto;right:8%}
.quem{background:#fff}
[data-ficha]{display:grid;grid-template-columns:minmax(90px,170px) 1fr;gap:16px;align-items:center;margin-top:12px}
h2{font:400 28px/1.05 'Titan One';margin-bottom:6px;text-wrap:balance}
dl{margin-top:10px}dl div{display:flex;gap:8px;border-top:3px dotted #17120f;padding:4px 0}dt{width:52px;flex:none}dd{font-weight:400}
.fim{background:#ffd83d;flex-direction:row;align-items:center;gap:12px}
.fim>div:first-child{flex:1}.fim p{margin-bottom:12px;max-width:46ch}.fim .bt{margin:0 8px 8px 0}.fim .b2{background:#17120f;color:#fff}
.ola{width:26%;max-width:170px;align-self:flex-end;margin-bottom:-14px}
footer{color:#fff;max-width:1180px;margin:auto;padding:16px}
@media(min-width:800px){
header span{display:block}
.pg{grid-template-columns:repeat(12,1fr);padding:18px;gap:16px}
.capa{grid-column:span 7;grid-row:span 2}.capa .balao{bottom:310px;right:60px}.cena .p1{max-width:300px}
.t0,.t1{grid-column:span 5}.t2{grid-column:span 5}.t3{grid-column:span 4}.t4{grid-column:span 3}
.banco{grid-column:span 6;min-height:280px}.quem{grid-column:span 6}.fim{grid-column:span 12}
.it{width:100px}}`,
  })
}
