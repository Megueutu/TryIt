{
  const { slot, bt, TIERS, art, ITENS, dados, fotos } = Lab
  const ALT = ['2.840 m', '1.900 m', '1.100 m', 'Pé da serra', '30 m abaixo do mar']
  const nuvem = c => `<svg class="nv ${c}" viewBox="0 0 160 60"><path d="M20 56a18 18 0 0 1 4-35 30 30 0 0 1 56-7 24 24 0 0 1 42 10 17 17 0 0 1 14 32z" fill="#fff"/><path d="M20 56a18 18 0 0 1-9-20c20 12 90 14 130-2a17 17 0 0 1-5 22z" fill="#dbeef8"/></svg>`
  const pino = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0h6v10h-6z" fill="#6b4a33"/><path d="M0-46l15 24H7l13 24h-40l13-24h-8z" fill="#1f6b4f"/><path d="M0-46l15 24H7l13 24H2z" fill="#18573f"/></g>`
  Lab.skin({
    id: 'montanha', nome: 'Montanha', pernas: true,
    ideia: 'A página é uma montanha. O S fica no pico, o D no fundo do mar e o banco vem de teleférico.',
    cores: ['#8ed2f2', '#5b6fae', '#ffcf4a'],
    fontes: 'family=Grandstander:wght@500;700;900',
    html: () => `
<div class="ceu"><header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
  <i class="sol"></i>${nuvem('n1')}${nuvem('n2')}
  <h1>Comida de festa e de rua</h1><p class="sub">Toque num item, depois numa placa. Quanto mais alto, melhor.</p>
  <section class="tele" data-t="5"><button type="button" class="leg">Banco: quem ainda vai subir</button><div class="cabo">${slot(5)}</div></section>
</div>
<div class="serra">
  <svg class="mt" viewBox="0 0 100 100" preserveAspectRatio="none">
    <path d="M-20 46L8 30l14 9 16-13 20 12 22-16 40 22v66H-20z" fill="#b7d8ec"/>
    <path d="M50 0l7 5 5 1 8 9 7 3 9 15 8 5 14 24v42H-8V60l12-20 9-6 9-15 8-3 8-10 5-1z" fill="#6f83c1"/>
    <path d="M50 0l7 5 5 1 8 9 7 3 9 15 8 5 14 24v42H56l5-22-9-14 8-17-10-10 6-12z" fill="#5668a6"/>
    <path d="M50 0l7 5 5 1 6 7-5 0-3 4-6-3-3 5-5-4-4 5-4-6-6 3 4-6 3-5 5-1z" fill="#fff"/><path d="M50 0l7 5 5 1 6 7-5 0-3 4-6-3 1-7z" fill="#dce8fa"/>
    <path d="M-8 60c20-9 34 3 52-1s40-9 64 1v42H-8z" fill="#4fae6e"/><path d="M-8 70c26-6 40 8 62 3s36-7 54-3v32H-8z" fill="#3b9560"/>
    <path d="M-8 84c30-6 50 6 72 3s30-6 44-4v20H-8z" fill="#f6dda0"/>
  </svg>
  ${TIERS.slice(0, 4).map((t, i) => `<section class="z z${i}" data-t="${i}">${i === 2 ? `<svg class="mato" viewBox="0 0 400 60">${pino(24, 50, 1.1)}${pino(58, 54, .8)}${pino(344, 50, 1)}${pino(378, 52, 1.2)}</svg>` : ''}<button type="button" class="leg"><b>${t.l}</b><span>${t.n}<small>${ALT[i]}</small></span></button>${slot(i)}</section>`).join('')}
</div>
<div class="mar"><svg class="onda" viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M0 12q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v14H0z" fill="#2b8fb8"/></svg>
  <section class="z z4" data-t="4"><button type="button" class="leg"><b>D</b><span>${TIERS[4].n}<small>${ALT[4]}</small></span></button>${slot(4)}
  <svg class="peixe" viewBox="0 0 90 50"><path d="M60 25c-8 14-34 18-50 0 16-18 42-14 50 0l22-15c-5 10-5 20 0 30z" fill="#ff8b4a"/><path d="M60 25c-8 14-34 18-50 0 20 6 40 6 50 0z" fill="#e66c2c"/><circle cx="24" cy="21" r="3.400" fill="#12303f"/></svg></section>
  <div class="fundo"><section class="placa"><div data-ficha></div></section>
  <section class="bau"><svg viewBox="0 0 220 130"><path d="M20 60h180v64H20z" fill="#a8622c"/><path d="M20 60h180v18H20z" fill="#7f451b"/><path d="M14 58C14 20 40 4 60 4h100c20 0 46 16 46 54z" fill="#c67a3a"/><path d="M50 4h20v120H50zM150 4h20v120h-20z" fill="#ffcf4a"/><path d="M160 4c20 0 46 16 46 54h-20c0-30-14-50-36-54z" fill="#0002"/><rect x="94" y="48" width="32" height="32" rx="5" fill="#ffcf4a"/><path d="M110 58v12" stroke="#7f451b" stroke-width="7" stroke-linecap="round"/></svg>
  <h2>O tesouro é um arquivo</h2><p>Sua lista inteira cabe num .tierlist: imagens, notas e cores. Guarde, mande para alguém, abra de novo quando quiser.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
  <footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>
</div>`,
    ficha: id => `<div class="ft">${art(id, Lab.humorDe(id), true)}</div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p>${dados(id)}`,
    css: `
body{background:#0d3a55;color:#17304a;font:500 17px/1.4 Grandstander,cursive}
.s-montanha .art{--ln:#1b2b45;--lw:3}
.ceu{position:relative;background:linear-gradient(#5db9ea,#c5e9f7);padding:12px 16px 0;overflow:hidden}
.ceu>*{position:relative}
header{display:flex;justify-content:space-between;align-items:center;max-width:1100px;margin:auto;z-index:2}
.logo{font-size:32px;font-weight:900;color:#fff}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:4px 18px 0;border-radius:99px;background:#fff;font-weight:700;box-shadow:0 4px 0 #17304a33}
.bt:active{transform:translateY(3px);box-shadow:none}
h1{font-weight:900;font-size:clamp(42px,11vw,92px);line-height:.94;color:#17304a;max-width:9em;margin:34px auto 12px;text-align:center;text-wrap:balance;letter-spacing:-.02em;z-index:2}
.sub{text-align:center;max-width:26em;margin:auto;z-index:2}
.sol{position:absolute!important;width:220px;height:220px;border-radius:50%;background:#ffcf4a;right:-60px;top:70px;box-shadow:0 0 0 26px #ffcf4a55,0 0 0 60px #ffcf4a2e}
.nv{position:absolute!important;width:170px}.n1{left:-50px;top:80px}.n2{right:-30px;top:300px;width:140px}
.tele{margin:26px -16px 0;padding-top:0;position:relative;z-index:3}
.tele>.leg{display:block;margin:0 auto;min-height:44px;font-weight:700}
.cabo{position:relative;padding-top:6px}
.cabo::before{content:"";position:absolute;left:0;right:0;top:10px;height:4px;background:#17304a}
.cabo .slot{flex-wrap:nowrap;overflow-x:auto;gap:18px;padding:0 24px 24px;scrollbar-width:none;justify-content:safe center;min-height:170px}
.cabo .it{flex:none;width:112px;margin-top:4px;padding:34px 12px 14px}
.cabo .it::before{content:"";position:absolute;z-index:-1;inset:30px 0 0;background:linear-gradient(#ff6b4a 0 14px,#fff 14px 22px,#e4f5fd 22px calc(100% - 10px),#ff6b4a calc(100% - 10px));border-radius:18px;box-shadow:inset -10px 0 0 #0001}
.cabo .it::after{content:"";position:absolute;left:50%;top:2px;width:4px;height:30px;background:#17304a}
.cabo .mb{display:none}.cabo .art{height:78px}
.cabo .it b{color:#17304a;display:block;line-height:1.05;font-size:15px;padding-top:2px;min-height:32px;display:grid;place-items:center}
.serra{position:relative;background:linear-gradient(#c5e9f7,#e8f6f4);margin-top:-1px}
.mt{position:absolute;inset:0;width:100%;height:100%}
.z{position:relative;min-height:235px;padding:26px 16px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;max-width:1100px;margin:auto}
.z0{min-height:330px;padding-top:80px}
.leg b{font-size:40px;font-weight:900;line-height:1;padding-top:6px}
.z>.leg{position:relative;display:flex;align-items:center;gap:12px;background:#c98a4c;color:#2a1708;padding:6px 34px 6px 16px;min-height:60px;clip-path:polygon(0 6%,calc(100% - 24px) 0,100% 50%,calc(100% - 24px) 100%,0 94%);font-weight:700;line-height:1.1;margin-bottom:14px;background-image:linear-gradient(#dfa466 0 8px,#0000 8px),linear-gradient(#0000 80%,#a96b33 80%)}
.leg small{display:block;font-weight:500;font-size:14px}
.z1>.leg,.z3>.leg{align-self:flex-start}.z2>.leg{align-self:flex-end}
.z.alvo>.leg,.levando .z:hover>.leg{transform:scale(1.08)}
.slot{gap:8px 18px;justify-content:center;align-items:flex-end;min-height:60px}
.z .it{width:88px}
.z{--som:#17304a55}
.z .it b{display:block;font-size:15px;font-weight:700;line-height:1.05;margin-top:5px;color:#fff;text-shadow:0 0 3px #17304a,0 0 3px #17304a,0 0 5px #17304a,0 1px 2px #17304a}
.z0 .it{width:112px}.z0 .slot{row-gap:24px}
.it.mao .art{animation:b .45s infinite alternate}@keyframes b{to{transform:translateY(-12px)}}
.z1 .slot{align-self:center}
.mato{position:absolute;left:0;right:0;bottom:14px;width:100%;opacity:.95}
.mar{position:relative;background:linear-gradient(#2b8fb8,#14618c 40%,#0d3a55);color:#eaf7fd}
.onda{position:absolute;left:0;bottom:100%;width:100%;height:22px;margin-bottom:-1px}
.z4{min-height:300px;color:#2a1708}
.peixe{position:absolute;width:84px;right:8%;top:40px;animation:n 6s ease-in-out infinite alternate}@keyframes n{to{transform:translateX(-60px)}}
.fundo{max-width:1100px;margin:auto;padding:20px 16px;display:grid;gap:40px}
.placa{background:#fff;color:#17304a;border-radius:26px;padding:22px;display:grid}
.ft{width:130px;float:right;margin:-54px 0 4px 10px}
h2{font-weight:900;font-size:32px;line-height:1.05;margin-bottom:8px}
dl{display:flex;flex-wrap:wrap;gap:6px 24px;margin-top:14px;clear:both}dt{font-size:15px}dd{font-weight:900;font-size:21px}
.bau{text-align:center}.bau svg{width:200px;margin:0 auto 14px}.bau p{max-width:34em;margin:0 auto 16px}.bau .bt{color:#17304a;margin:4px}.bau .b2{background:#ffcf4a}
footer{text-align:center;padding:24px 16px;font-size:15px}
@media(min-width:800px){.z0{min-height:420px}.z .it{width:112px}.z0 .it{width:150px}.fundo{grid-template-columns:1fr 1fr;align-items:center;gap:60px}.n1{width:260px;left:4%;top:150px}.n2{width:220px;right:16%;top:240px}.sol{width:320px;height:320px;right:5%;top:60px}}`,
  })
}
