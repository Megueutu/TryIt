{
  const { slot, bt, TIERS, art, ITENS, humorDe, lista } = Lab
  const ZONA = ['Zona de taça', 'Zona de vaga', 'Meio de tabela', 'Sinal amarelo', 'Rebaixamento']
  const baixa = s => s[0].toLowerCase() + s.slice(1)
  Lab.skin({
    id: 'jornal', nome: 'Jornal',
    ideia: 'Caderno de esportes em papel rosa. A manchete muda conforme quem lidera e quem cai.',
    cores: ['#f9cfc0', '#1a1412', '#c8102e'],
    fontes: 'family=Abril+Fatface&family=Newsreader:ital,wght@0,400;0,600;0,700;1,500',
    html: () => `
<div class="pap"><header><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav><b class="logo">TierIt</b><p>Comida de festa e de rua. Edição de domingo, preço: nada.</p></header>
<div class="capa"><h1 id="man"></h1><figure><div id="fot"></div><figcaption id="leg"></figcaption></figure><div class="txt"><p id="t1"></p><p id="t2"></p></div></div>
<div class="corpo"><div class="tabela"><h2>A classificação</h2>${TIERS.slice(0, 5).map((t, i) => `<section class="z z${i}" data-t="${i}"><button type="button" class="leg"><b>${t.l}</b><span>${t.n}<small>${ZONA[i]}</small></span></button>${slot(i)}</section>`).join('')}</div>
<aside><section class="cla" data-t="5"><button type="button" class="leg">Classificados</button><p>Procuram colocação. Toque num anúncio e depois numa zona da tabela.</p>${slot(5)}</section>
<section class="perfil"><h2>Perfil</h2><div data-ficha></div></section>
</aside><section class="assine"><h2>Leve o jornal inteiro</h2><p>A lista cabe num arquivo .tierlist, com imagens e notas. Quem receber abre a mesma edição.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
<footer>TierIt é grátis, sem conta e sem anúncio de verdade. As notas desta lista são de exemplo.</footer></div>`,
    item: (id, t, n) => t === 5
      ? `<span class="ic">${art(id, humorDe(id, t))}</span><span><b>${ITENS[id].nome}</b> procura tier. ${ITENS[id].obs}</span>`
      : `<i>${lista(0).length * (t > 0) + lista(1).length * (t > 1) + lista(2).length * (t > 2) + lista(3).length * (t > 3) + n + 1}</i><span class="ic">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}<small>${ITENS[id].onde}</small></b><em>${ITENS[id].nota}</em>`,
    ficha: id => `<div class="rt">${art(id, humorDe(id))}</div><h3>${ITENS[id].nome}</h3><p>${ITENS[id].obs}</p>${Lab.dados(id)}`,
    depois: app => {
      const S = lista(0), D = lista(4), q = i => app.querySelector(i), a = S[0], d = D[0]
      q('#man').textContent = a && d ? `${ITENS[a].nome} lidera, ${baixa(ITENS[d].nome)} amarga a D` : a ? `${ITENS[a].nome} lidera sem ninguém na lanterna` : 'Ninguém merece o S neste domingo'
      const f = a || lista(1)[0] || 'coxinha'
      q('#fot').innerHTML = art(f, a ? 0 : 3)
      q('#leg').textContent = a ? `${ITENS[a].nome}, na manhã de ontem, sem sinal de modéstia.` : `${ITENS[f].nome} viu o topo de perto e voltou.`
      q('#t1').textContent = `${ITENS[f].obs} A torcida concorda, e quem discorda já está montando a própria tabela.`
      q('#t2').textContent = d ? `No outro extremo, o clima é de velório. ${ITENS[d].obs}` : 'No outro extremo, a zona de rebaixamento segue vazia. A redação desconfia de generosidade.'
    },
    css: `
body{background:#e9b3a1;color:#1a1412;font:400 18px/1.4 Newsreader,serif}
.pap{background:#f9cfc0;max-width:1180px;margin:auto;padding:12px 16px 30px}
.s-jornal .art{--ln:#1a1412}
header{text-align:center;border-bottom:6px double #1a1412;padding-bottom:10px;position:relative}
nav{display:flex;justify-content:space-between}
.bt{min-height:44px;font-weight:700;text-decoration:underline;text-underline-offset:4px;min-width:44px}
.logo{display:block;font:400 clamp(84px,27vw,210px)/.8 'Abril Fatface';letter-spacing:-.03em;margin:0 0 .14em}
header p{border-top:1px solid;padding-top:8px;font-size:17px}
.capa{padding:18px 0;border-bottom:2px solid}
h1{font:400 clamp(43px,12vw,104px)/.96 'Abril Fatface';letter-spacing:-.015em;text-wrap:balance}
figure{margin:18px 0 10px}
#fot{background:radial-gradient(#c8102e 34%,#0000 37%) 0 0/9px 9px,#f3a794;padding:58px 22% 0;overflow:hidden;border:2px solid}
#fot .art{margin-bottom:-12%}
figcaption{font-size:16px;font-style:italic;font-weight:500;padding-top:6px}
.txt{columns:2 260px;column-gap:28px;column-rule:1px solid}.txt p+p{text-indent:1.4em}
.txt p:first-child::first-letter{font:400 62px/.78 'Abril Fatface';float:left;padding:6px 8px 0 0}
h2{font:400 34px/1 'Abril Fatface';padding:16px 0 10px}
.z{border-top:4px solid #1a1412;padding-bottom:10px;--z:#1a1412}
.z0{--z:#11603c}.z1{--z:#1c4f8f}.z3{--z:#a34700}.z4{--z:#c8102e}
.z .leg{display:flex;width:100%;align-items:center;gap:10px;min-height:52px;font-weight:700;line-height:1.05;color:var(--z)}
.z .leg b{font:400 44px/1 'Abril Fatface';width:44px}
.leg small{display:block;font-weight:400;font-size:16px;color:#1a1412}
.z.alvo,.levando .z:hover{background:#fde8df}
.slot{display:block;min-height:10px}
.z .it{display:grid;grid-template-columns:30px 52px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;border-top:1px solid #1a141266;padding:7px 4px;background:#0000}
.z .it i{font:400 22px/1 'Abril Fatface';text-align:right;color:var(--z)}
.ic{display:block;width:46px}
.z .it b{font-size:20px;line-height:1.1}.z .it small{display:block;font-weight:400;font-size:16px}
.z .it em{font:400 27px/1 'Abril Fatface'}
.it.mao{background:#1a1412!important;color:#f9cfc0}.it.mao i,.it.mao em{color:#f9cfc0!important}
.vazio{border-top:1px solid #1a141266}.vazio::after{content:"Sem representantes nesta rodada.";font-style:italic;padding:10px 4px;display:block}
.cla{border:2px solid;padding:0 12px 12px;margin-top:22px}
.cla .leg{font:400 34px/1 'Abril Fatface';min-height:56px;width:100%}
.cla .slot{display:grid;margin-top:10px}
.cla .slot.vazio::after{content:"Página sem anúncios. Todo mundo empregado."}
.cla .it{text-align:left;display:grid;grid-template-columns:52px 1fr;gap:12px;padding:10px 0;border-top:1px solid;font-size:17px;line-height:1.25;align-items:center}
.cla .it.mao{padding:10px}
[data-ficha]{border-top:4px solid;padding-top:14px}
.rt{float:right;width:112px;background:#f3a794;border:2px solid;padding:26px 16px 0;margin:0 0 8px 14px;overflow:hidden}.rt .art{margin-bottom:-12px}
h3{font:400 28px/1 'Abril Fatface';margin-bottom:6px}
.perfil dl{clear:both;padding-top:10px}.perfil dl div{display:flex;justify-content:space-between;border-top:1px solid #1a141266;padding:5px 0}dd{font-weight:700}
.assine{background:#1a1412;color:#f9cfc0;padding:6px 18px 20px;margin-top:24px}
.assine p{margin-bottom:10px}.assine .bt{margin-right:18px;background:#f9cfc0;color:#1a1412;padding:0 16px;text-decoration:none;margin-top:8px}.assine .b2{background:#c8102e;color:#fff}
footer{border-top:6px double;margin-top:24px;padding-top:12px;font-size:16px}
@media(min-width:800px){.pap{padding:16px 40px 40px}.capa{display:grid;grid-template-columns:1.25fr 1fr;gap:0 36px}.capa h1{grid-column:1}figure{grid-column:2;grid-row:1/3;margin:0}.txt{align-self:end;padding-top:22px}.corpo{display:grid;grid-template-columns:1.6fr 1fr;gap:0 36px;grid-template-rows:auto 1fr}aside{grid-column:2;grid-row:1/3;border-left:1px solid;padding-left:36px}.z{display:grid;grid-template-columns:190px 1fr}.z .leg{align-items:flex-start;padding-top:10px}.z .slot .it:first-child{border-top:0}.vazio{border:0}}`,
  })
}
