{
  const { slot, bt, TIERS } = Lab
  Lab.skin({
    id: 'estante', nome: 'Estante', pernas: true,
    ideia: 'Quarto de brinquedos. Cada tier é uma prateleira, a letra é um cubo de madeira e o banco é o baú.',
    cores: ['#1e6464', '#d99a5b', '#f25c3d'],
    fontes: 'family=Chango&family=Baloo+2:wght@500;700;800',
    html: () => `
<div class="parede">
  <header><b class="logo">TierIt</b><nav>${bt('abrir', 'Abrir')}${bt('nova', 'Nova lista')}</nav></header>
  <div class="luz"></div>
  <h1>Comida de festa e de rua</h1>
  <div class="movel"><i class="topo"></i>
    ${TIERS.slice(0, 5).map((t, i) => `<section class="nicho k${i}" data-t="${i}"><button type="button" class="leg"><span class="cubo">${t.l}</span><span>${t.n}</span></button>${slot(i)}</section>`).join('')}
    <i class="pes"></i></div>
</div>
<div class="chao">
  <section class="bau" data-t="5"><button type="button" class="leg">Baú: ainda sem lugar</button>${slot(5)}<i class="caixa"></i></section>
  <div class="tapete">
    <section class="quadro"><div data-ficha></div></section>
    <section class="cx"><h2>Leve a estante embora</h2><p>Tudo cabe num arquivo .tierlist: imagens, notas e cores. Abra em outro computador e está tudo no lugar.</p>${bt('baixar', 'Baixar .tierlist')}${bt('imagem', 'Tirar foto (PNG)', 'b2')}</section>
  </div>
  <footer>TierIt é grátis, sem conta e sem anúncio. As notas desta lista são de exemplo.</footer>
</div>`,
    css: `
body{background:#c77f4a;color:#2b1a10;font:500 17px/1.4 'Baloo 2',sans-serif}
.s-estante .art{--ln:#2b1a10}
.parede{background:#1e6464;background-image:radial-gradient(circle at 50% 100%,#0000 13px,#2a7674 14px 17px,#0000 18px),radial-gradient(circle at 50% 100%,#0000 13px,#2a7674 14px 17px,#0000 18px);background-size:48px 48px;background-position:0 0,24px 24px;padding:12px 14px 0;position:relative;border-bottom:16px solid #f4e6cc;box-shadow:inset 0 -6px 0 #0d4444}
header{display:flex;justify-content:space-between;align-items:center;max-width:1040px;margin:auto}
.logo{font:400 26px/1 Chango;color:#ffd98a}
nav{display:flex;gap:8px}
.bt{min-height:46px;padding:0 18px;background:#f4e6cc;border-radius:10px;font-weight:700;box-shadow:0 4px 0 #b99b6a}
.bt:active{transform:translateY(4px);box-shadow:none}
h1{font:400 clamp(32px,8.6vw,64px)/1.02 Chango;color:#fff3dc;text-align:center;max-width:11em;margin:28px auto 26px;text-wrap:balance}
.movel{max-width:980px;margin:auto;background:#a9642f;padding:14px;display:grid;grid-template-columns:repeat(2,1fr);gap:14px;position:relative;border-radius:8px 8px 0 0;box-shadow:0 0 0 3px #6d3b17,0 18px 0 -6px #0003;background-image:repeating-linear-gradient(92deg,#0000 0 22px,#9a5826 22px 24px,#0000 24px 51px,#b8713a 51px 52px)}
.topo{position:absolute;left:-10px;right:-10px;top:-16px;height:22px;background:#d99a5b;border-radius:8px;box-shadow:inset 0 -7px 0 #a9642f,0 0 0 3px #6d3b17}
.pes{grid-column:span 2;height:10px}
.nicho{grid-column:span 2;background:linear-gradient(#5f3113,#7f4720 60%);box-shadow:inset 0 14px 0 #4a240c,inset 10px 0 0 #6d3b17;min-height:176px;padding:20px 6px 0 20px;display:flex;align-items:flex-end;gap:8px;position:relative}
.nicho{overflow:hidden}.nicho .it::after,.nicho .slot::before{content:"";position:absolute;left:-900px;right:-900px;bottom:0;height:34px;background:linear-gradient(#e8b07a 0 24px,#c98548 24px);z-index:-1}.nicho .slot::before{left:-900px}.nicho .slot{position:relative;min-height:34px}
.k2,.k3{grid-column:span 1;flex-direction:column;align-items:flex-start;justify-content:flex-end;padding-top:24px}
.nicho>*{position:relative;z-index:1}.nicho>.leg{z-index:2}
.leg{flex:none;font-weight:700;color:#ffe9c7;line-height:1.05;font-size:15px}
.nicho>.leg{display:flex;flex-direction:column;gap:8px;align-items:flex-start;width:62px;padding-bottom:30px;flex-direction:column-reverse}
.k2>.leg,.k3>.leg{flex-direction:row;align-items:center;width:auto;padding:0}
.cubo{font:400 32px/54px Chango;width:54px;height:54px;text-align:center;border-radius:6px;background:#ffcf57;color:#2b1a10;box-shadow:inset 0 0 0 5px #fff6,8px -8px 0 -1px #d49b22;position:relative}
.k1 .cubo{background:#ff8a5c;box-shadow:inset 0 0 0 5px #fff6,8px -8px 0 -1px #cf5a2c}.k2 .cubo{background:#7fd0b4;box-shadow:inset 0 0 0 5px #fff6,8px -8px 0 -1px #45977b}.k3 .cubo{background:#8fc4f0;box-shadow:inset 0 0 0 5px #fff6,8px -8px 0 -1px #5589b8}.k4 .cubo{background:#d8c9ba;box-shadow:inset 0 0 0 5px #fff6,8px -8px 0 -1px #a08c79;transform:rotate(-8deg)}
.slot{gap:14px 6px;align-items:flex-end;flex:1;padding-bottom:0}
.it{width:72px;padding-bottom:0;line-height:1;font-size:14px}
.it b{display:block;color:#2b1a10;font-weight:700;margin-top:0;line-height:1;height:34px;display:grid;place-items:center;letter-spacing:-.01em}
.nicho .it .art{filter:drop-shadow(7px 0 0 #0003)}
.k0 .it{width:clamp(88px,26vw,104px)}
.it.mao .art{transform:translateY(-14px) rotate(-5deg)}
.nicho.alvo,.levando .nicho:hover{background:linear-gradient(#8a4a1f,#b56d38)}
.chao{background:repeating-linear-gradient(90deg,#d68f58 0 118px,#b86f3b 118px 120px);padding:0 14px 100px;margin-bottom:-84px}
.bau{max-width:560px;margin:auto;position:relative;padding:14px 26px 96px;top:-8px;text-align:center}
.bau .leg{position:absolute;left:0;right:0;bottom:12px;z-index:3;text-align:center;font:400 18px/1.2 Chango;min-height:56px;color:#fff}
.bau .slot{justify-content:center;position:relative;z-index:1;min-height:96px;gap:2px 8px}
.bau .it{width:92px;margin-bottom:-14px}.bau .it b{background:#fff;border-radius:6px;position:relative;z-index:4;font-size:14px;height:auto;padding:4px 2px;margin-top:-26px}.bau .mb path:first-child{display:none}
.caixa{position:absolute;inset:auto 0 0;height:100px;background:#f25c3d;border-radius:8px 8px 16px 16px;box-shadow:inset 0 14px 0 #ff8465,inset 0 -12px 0 #c43f24,0 10px 0 #0002;z-index:0}
.bau .slot::before{content:"";position:absolute;inset:30px -26px -40px;background:#8f2a15;border-radius:14px 14px 0 0;z-index:-1}
.tapete{max-width:1040px;margin:44px auto 0;display:grid;gap:28px}
.quadro{background:#fff8ea;border:14px solid #1e6464;border-radius:6px;box-shadow:0 10px 0 #0002,inset 0 4px 0 #0002;padding:20px}
.fotos{display:flex;gap:10px;margin-bottom:12px}.fotos span{flex:1;max-width:110px;background:#ffd98a;border-radius:10px;padding:16px 10px 8px}.fotos span:nth-child(2){background:#a7dcc9}.fotos span:nth-child(3){background:#ffb199}
h2{font:400 26px/1.1 Chango;margin-bottom:8px}
dl{display:flex;flex-wrap:wrap;gap:4px 24px;margin-top:12px}dt{font-size:15px}dd{font-weight:800;font-size:21px;line-height:1.1}
.cx{background:#e3b174;padding:26px 22px 24px;border-radius:4px;background-image:linear-gradient(90deg,#0000 44%,#f3dcb4 44% 56%,#0000 56%);background-size:100% 14px;background-repeat:no-repeat;box-shadow:inset 0 14px 0 #cf9854,0 10px 0 #0002;align-self:center}
.cx .bt{margin:14px 8px 0 0}.cx .b2{background:#1e6464;color:#fff;box-shadow:0 4px 0 #0d4444}
footer{padding:28px 0;text-align:center}
@media(min-width:800px){.nicho{min-height:210px}.nicho>.leg{width:110px;font-size:17px}.it{width:106px;font-size:16px}.k0 .it{width:132px}.k2>.leg,.k3>.leg{width:auto}.tapete{grid-template-columns:1.2fr 1fr}.slot{gap:14px 22px}.k0{min-height:230px}}`,
  })
}
