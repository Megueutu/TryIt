{
  const { slot, bt, TIERS, art, ITENS, humorDe, dados } = Lab
  const flor = '<svg class="flor" viewBox="0 0 120 40"><path d="M4 20c20-22 40-16 52 0 12-16 32-22 60 0-28 22-48 16-60 0-12 16-32 22-52 0z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="58" cy="20" r="7" fill="currentColor"/><path d="M22 20c8-7 16-7 22 0-6 7-14 7-22 0zM72 20c8-7 18-7 26 0-8 7-18 7-26 0z" fill="currentColor"/></svg>'
  const REDE = ['#e8324a', '#1663b5', '#f5a700', '#0f8f57']
  Lab.skin({
    id: 'barco', nome: 'Barco',
    ideia: 'Barco de linha da Amazônia, com letra pintada por abridor. Tábuas são tiers e o banco dorme na rede.',
    cores: ['#d8243c', '#1257a8', '#0e8a54'],
    fontes: 'family=Rye&family=Zilla+Slab:wght@500;700',
    html: () => `
<header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
<svg class="mata" viewBox="0 0 1200 180" preserveAspectRatio="xMidYMax slice"><path d="M0 180V96q30-40 64-18 20-46 62-24 26-34 60-6 30-30 58 4 40-36 74 0 26-30 62-2 34-40 76-4 22-26 54-2 40-44 82-2 24-24 52 0 40-40 76 2 30-32 62-4 34-36 74 2 26-30 60 0 34-34 72 2 26-28 58 0 28-26 56 8 22-16 38 6 24-20 44 14v108z" fill="#2c8a5b"/><path d="M0 180v-44q40-34 80-6 40-32 86 0 40-30 88 2 40-30 82-2 46-34 92 0 40-28 84 0 44-32 90 2 40-30 84-2 44-32 88 2 40-30 84-2 46-32 92 0 40-28 82 0 44-30 88 6 30-20 80 4v44z" fill="#1c6b47"/></svg>
<div class="barco">
  <div class="teto"></div>
  <div class="placa">${flor}<h1>Comida de festa e de rua</h1>${flor}</div>
  <section class="conves" data-t="5"><button type="button" class="leg">Na rede, esperando a vez</button>${slot(5)}<i class="grade"></i></section>
  <div class="casco">${TIERS.slice(0, 5).map((t, i) => `<section class="tb b${i}" data-t="${i}"><button type="button" class="leg"><b data-l="${t.l}">${t.l}</b><span>${t.n}</span></button>${slot(i)}</section>`).join('')}</div>
</div>
<div class="rio"><svg class="agua" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 20q12.500-16 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0v22H0z" fill="#8c5a30"/></svg>
  <div class="cx"><section class="passagem"><p>Passagem</p><div data-ficha></div></section>
  <section class="porao"><h2>Vai no porão, chega inteiro</h2><p>Sua lista embarca num arquivo .tierlist com imagens, notas e cores. Quem receber abre igual, em qualquer porto.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Baixar imagem', 'b2')}</section></div>
  <footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer></div>`,
    item: (id, t, n) => t === 5
      ? `<svg class="rede" viewBox="0 0 110 120" preserveAspectRatio="none"><path d="M3 0L16 62M107 0L94 62" stroke="#5a3a1e" stroke-width="3" fill="none"/><path d="M10 50c8 78 82 78 90 0-18 40-72 40-90 0z" fill="${REDE[n % 4]}"/><path d="M14 66c14 42 68 42 82 0" stroke="#fff" stroke-width="5" stroke-dasharray="9 6" fill="none"/></svg><span class="dorme">${art(id, humorDe(id, t))}</span><b>${ITENS[id].nome}</b>`
      : `<span class="vigia"><span>${art(id, humorDe(id, t))}</span></span><b>${ITENS[id].nome}</b>`,
    ficha: id => `<div class="vigia"><span>${art(id, humorDe(id))}</span></div><div><h2>${ITENS[id].nome}</h2><p>${ITENS[id].obs}</p></div>${dados(id)}`,
    css: `
body{background:#6d4322;color:#12284a;font:500 17px/1.4 'Zilla Slab',serif}
.s-barco{background:repeating-linear-gradient(#0000 0 60px,#b98450 60px 63px,#0000 63px 130px) 0 430px no-repeat,linear-gradient(#ffe9a8 0,#ffd27a 429px,#a87040 429px)}
.s-barco .art{--ln:#12213a}
header{display:flex;justify-content:space-between;align-items:center;max-width:1120px;margin:auto;padding:12px 16px;position:relative;z-index:2}
.logo{font:400 32px/1 Rye;color:#d8243c;text-shadow:1px 1px 0 #fff,2px 2px 0 #fff,3px 3px 0 #1257a8}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:0 18px;background:#fff;border:3px solid #1257a8;border-radius:24px;font-weight:700;color:#12284a}
.bt:active{background:#d8e8fb}
.mata{position:absolute;left:0;right:0;top:90px;width:100%;height:340px}
.barco{position:relative;max-width:1120px;margin:30px auto 0;padding:0 8px}
.teto{height:26px;background:#fff;border-radius:16px 40px 0 0;margin:0 -8px;box-shadow:inset 0 -8px 0 #d8243c}
.placa{background:#fff;margin:0 10px;padding:16px 12px 18px;text-align:center;border:solid #1257a8;border-width:0 6px;display:grid;justify-items:center;gap:8px}
.flor{width:150px;color:#0e8a54}.flor+h1+.flor{transform:scaleY(-1)}
h1{font:400 clamp(37px,10.200vw,84px)/1 Rye;color:#d8243c;text-shadow:1px 1px 0 #ffcf33,2px 2px 0 #ffcf33,3px 3px 0 #ffcf33,4px 4px 0 #1257a8,5px 5px 0 #1257a8;text-wrap:balance}
.conves{position:relative;margin:0 10px;padding:0 6px 46px;background:linear-gradient(#0b3b52,#17607c);border:solid #fff;border-width:0 6px}
.conves::before{content:"";position:absolute;inset:0 0 40px;background:repeating-linear-gradient(90deg,#fff 0 7px,#0000 7px 33.330%);opacity:.95}
.conves .leg{position:relative;display:block;margin:auto;color:#fff;font-weight:700;min-height:44px;background:#0b3b52;padding:0 14px}
.conves .slot{justify-content:safe center;gap:4px 2px;position:relative;min-height:150px}
.conves .it{width:106px;height:150px;font-weight:700;color:#fff;font-size:16px;line-height:1.05}
.rede{position:absolute;inset:0 0 28px;width:100%;height:122px}
.dorme{display:block;width:62px;margin:18px auto 0;transform:rotate(-9deg);position:relative}
.dorme .art{clip-path:inset(-30px -10px 14px)}
.conves .it b{position:absolute;left:0;right:0;top:122px;background:#0b3b52;padding:3px 0;border-radius:6px}
.grade{position:absolute;left:-6px;right:-6px;bottom:0;height:34px;background:linear-gradient(#fff 0 7px,#0000 7px 27px,#fff 27px),repeating-linear-gradient(90deg,#fff 0 5px,#0000 5px 18px),#0b3b52}
.casco{border-radius:0 0 90px 34px/0 0 130px 40px;overflow:hidden;margin:0 -8px;padding-bottom:46px;background:#fff;border-top:10px solid #ffcf33}
.tb{position:relative;display:grid;grid-template-columns:96px 1fr;gap:6px;padding:14px 10px 16px;color:#fff;background:repeating-linear-gradient(#0000 0 46px,#0002 46px 48px),var(--c);border-bottom:6px solid #fff}
.b0{--c:#d8243c;--x:#ffcf33;--y:#ff9d1e;--z:#5d0b18}.b1{--c:#1257a8;--x:#fff;--y:#a9d4ff;--z:#07264d}.b2{--c:#0e8a54;--x:#ffcf33;--y:#ffef9c;--z:#04472a}.b3{--c:#f5a700;--x:#d8243c;--y:#a3122a;--z:#fff;color:#3a2400}.b4{--c:#e9f0f3;--x:#1257a8;--y:#0c3c78;--z:#ffcf33;color:#12284a}
.tb .leg{text-align:center;align-self:center;font-weight:700;font-size:16px;line-height:1.05}
.tb .leg b{display:block;position:relative;font:400 88px/.95 Rye;color:var(--z);margin-bottom:6px;transform:translate(3px,3px)}
.tb .leg b::before,.tb .leg b::after{content:attr(data-l);position:absolute;inset:0;transform:translate(-5px,-5px)}
.tb .leg b::before{color:#fff;-webkit-text-stroke:7px #fff}
.b4 .leg b::before{color:#12284a;-webkit-text-stroke-color:#12284a}
.tb .leg b::after{background:linear-gradient(var(--x) 47%,var(--y) 47%);-webkit-background-clip:text;background-clip:text;color:#0000}
.tb.alvo,.levando .tb:hover{filter:brightness(1.12)}
.slot{gap:10px;align-items:flex-start}
.casco .it{width:82px;font-weight:700;font-size:16px;line-height:1.05}
.vigia{display:block;border-radius:50%;padding:7px;background:#e9c15a;box-shadow:inset 0 0 0 2px #7a5514,inset 0 0 0 4px #ffe59b,0 3px 0 #0003;margin-bottom:5px}
.vigia span{display:block;border-radius:50%;background:linear-gradient(150deg,#d9f4ff 0 38%,#a6dcf0 38%);box-shadow:inset 0 0 0 2px #7a5514;padding:17px 13px 9px}
.b0 .it{width:104px}
.it.mao .vigia,.it.mao .dorme{animation:bo .5s infinite alternate}@keyframes bo{to{transform:rotate(7deg)}}
.rio{position:relative;margin-top:-34px;background:repeating-linear-gradient(178deg,#0000 0 40px,#94613777 40px 43px,#0000 43px 92px),linear-gradient(#8c5a30,#6d4322);padding:40px 16px 100px;margin-bottom:-84px;color:#fff}
.agua{position:absolute;left:0;bottom:calc(100% - 1px);width:100%;height:26px}
.cx{max-width:1090px;margin:auto;display:grid;gap:34px}
.passagem{background:#fff4d2;color:#12284a;padding:16px 18px 18px;border-radius:14px;-webkit-mask:radial-gradient(circle 13px at 0 50%,#0000 97%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 97%,#000) 100% 0/51% 100% no-repeat;mask:radial-gradient(circle 13px at 0 50%,#0000 97%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 97%,#000) 100% 0/51% 100% no-repeat}
.passagem>p{font:400 18px/1 Rye;color:#0e8a54;border-bottom:3px solid;padding-bottom:10px;margin-bottom:14px}
[data-ficha]{display:grid;grid-template-columns:120px 1fr;gap:6px 16px;align-items:center}
h2{font:400 28px/1.1 Rye;margin-bottom:6px}.passagem h2{color:#d8243c}
dl{grid-column:span 2;display:flex;flex-wrap:wrap;gap:4px 26px;border-top:2px dashed #12284a66;padding-top:12px;margin-top:8px}dt{font-size:15px}dd{font-weight:700;font-size:20px;line-height:1.1}
.porao p{max-width:36em;margin-bottom:14px}.porao .bt{margin:0 8px 8px 0}.porao .b2{background:#ffcf33;border-color:#d8243c}
footer{max-width:1090px;margin:26px auto 0;font-size:16px}
@media(min-width:800px){.tb{grid-template-columns:200px 1fr;padding:18px 34px}.tb .leg b{font-size:120px}.tb .leg{font-size:20px}.casco .it{width:112px}.b0 .it{width:140px}.slot{gap:12px 24px}.casco{border-radius:0 0 420px 60px/0 0 420px 60px;padding-bottom:70px}.cx{grid-template-columns:1fr 1fr;align-items:center;gap:60px}.conves::before{background:repeating-linear-gradient(90deg,#fff 0 8px,#0000 8px 16.660%)}.conves .slot{gap:4px 30px}.mata{height:420px}.s-barco{background-position:0 510px,0 0;background-image:repeating-linear-gradient(#0000 0 60px,#b98450 60px 63px,#0000 63px 130px),linear-gradient(#ffe9a8 0,#ffd27a 509px,#a87040 509px)}}`,
  })
}
