{
  const { slot, bt, art, TIERS, lista } = Lab
  const PROF = ['Sim!!', 'quase lá', 'ok...', 'ver depois da aula', 'xiii']
  const RISCO = ['M20 52C8 30 30 6 58 9s40 30 24 48-58 18-66-6 14-44 44-45', 'M14 40C10 12 52 2 74 16s14 46-14 50S8 60 12 34', 'M12 12l72-3 2 54-73 3z', 'M10 60C30 66 60 66 86 58', 'M12 14l70 48M80 10L16 64']
  Lab.skin({
    id: 'caderno', nome: 'Caderno',
    ideia: 'Folha pautada, caneta azul e correção em vermelho. Feito na aula, no fundo da sala.',
    cores: ['#ffffff', '#2348b8', '#e0352b'],
    fontes: 'family=Gochi+Hand&family=Patrick+Hand',
    html: () => `
<div class="folha">
  <header><b class="logo">TierIt</b><nav>${bt('abrir', 'abrir')}${bt('nova', 'outra folha')}</nav></header>
  <div class="topo"><h1>Comida de festa e de rua</h1><p class="nota"><b>9,5</b>caprichou!</p></div>
  <p class="lin">Toque num item e depois na letra. Fica salvo sozinho, sem conta nenhuma.</p>
  ${TIERS.slice(0, 5).map((t, i) => `<section class="t t${i}" data-t="${i}"><button type="button" class="leg"><svg viewBox="0 0 96 72" preserveAspectRatio="none"><path d="${RISCO[i]}"/></svg><b>${t.l}</b></button><div><p class="n">${t.n}<em>${PROF[i]}</em></p>${slot(i)}</div></section>`).join('')}
  <section class="t banco" data-t="5"><button type="button" class="leg"><b>?</b></button><div><p class="n">ainda não decidi<em>decide logo</em></p>${slot(5)}</div></section>
  <div class="dupla"><section class="colado"><i></i><div data-ficha></div></section>
  <section class="bilhete"><h2>Passe adiante</h2><p>A lista vira um arquivo .tierlist, com as imagens e notas dentro. Quem receber abre igualzinho.</p>${bt('baixar', 'baixar o arquivo')}${bt('imagem', 'baixar imagem')}<svg class="av" viewBox="0 0 120 80"><path d="M4 44L112 8 74 72 50 52zM112 8L50 52l2 22 12-12"/></svg></section></div>
  <footer>TierIt, grátis e sem anúncio. As notas são de exemplo, não vale brigar.</footer>
</div>`,
    css: `
body{background:#3b6f63;color:#2348b8;font:20px/32px 'Patrick Hand',cursive}
.s-caderno{padding-top:12px}
.s-caderno .art{--ln:#2348b8;--lw:2.6;--a:#fff;--b:#dfe7fb;--c:#fff;--f:#2348b8}
.s-caderno .a-brigadeiro{--a:#2348b8;--b:#fff;--c:#fff;--f:#fff}.s-caderno .a-acai,.s-caderno .a-pudim,.s-caderno .a-churros{--b:#2348b8}.s-caderno .a-guarana,.s-caderno .a-cana{--b:#fff}
.s-caderno .coroa{fill:#fff36b}
.folha{position:relative;max-width:1060px;margin:0 auto;padding:0 16px 40px 64px;background:linear-gradient(90deg,#0000 51px,#f0837b 51px 53px,#0000 53px),repeating-linear-gradient(#0000 0 24px,#b9cdf0 24px 25px,#0000 25px 32px),#fdfdfb;border-radius:4px 14px 14px 4px;box-shadow:0 2px 0 #cfd6da,0 5px 0 #f4f4f0,0 7px 0 #c3cbd0,0 24px 40px #0006}
.folha::before{content:"";position:absolute;left:3px;top:0;bottom:40px;width:14px;background:radial-gradient(circle at 50% 50%,#2b5349 0 6px,#d5dadb 6px 7px,#0000 8px) 0 0/14px 192px}
header{display:flex;align-items:center;justify-content:space-between;height:64px}
.logo{font:400 34px/64px 'Gochi Hand'}
nav{display:flex;gap:16px}
.bt{min-height:44px;min-width:44px;text-decoration:underline;text-decoration-style:wavy;text-decoration-thickness:1.5px;text-underline-offset:5px}
.topo{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
h1{font:400 clamp(44px,11.5vw,84px)/clamp(48px,11.5vw,96px) 'Gochi Hand';max-width:8em;padding:8px 0;text-wrap:balance}
.nota{color:#e0352b;transform:rotate(9deg);text-align:center;flex:none;line-height:24px;font-family:'Gochi Hand';margin-top:20px}
.nota b{display:block;font-size:52px;line-height:62px;border:3px solid;border-radius:58% 42% 55% 45%/48% 55% 45% 52%;padding:4px 14px;font-weight:400}
.lin{max-width:36em;margin-bottom:32px}
.t{position:relative;padding:0 0 32px;min-height:160px}
.leg{position:absolute;left:-46px;top:0;width:80px;height:72px;color:#2348b8}
.leg svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;overflow:visible}
.leg b{font:400 58px/72px 'Gochi Hand';display:block;text-align:center}
.t0 .leg svg{stroke:#e0352b}
.n{padding-left:44px;font-size:26px;font-family:'Gochi Hand'}
.n em{font-style:normal;color:#e0352b;margin-left:14px;display:inline-block;transform:rotate(-4deg);font-size:21px}
.slot{padding-left:34px;gap:8px 12px;min-height:80px;margin-top:8px}
.it{width:84px;line-height:20px;padding:6px 2px;border-radius:40% 60% 55% 45%/50% 45% 55% 50%}
.it:nth-child(even){transform:rotate(3deg)}.it:nth-child(3n){transform:rotate(-3deg)}
.it b{font-weight:400;display:block;margin-top:4px}
.it.mao{background:#fff36b}
.t.alvo .leg,.levando .t:hover .leg{color:#e0352b;transform:scale(1.12)}
.levando .t{cursor:pointer}
.dupla{display:grid;gap:32px;margin:16px 0 32px}
.colado{position:relative;background:#fff36b;color:#1b2f6b;padding:32px 20px 20px;transform:rotate(-1.5deg);box-shadow:2px 6px 14px #0003;max-width:440px}
.s-caderno .colado .art{--ln:#1b2f6b;--a:#fffbd0;--c:#fffbd0}
.colado>i{position:absolute;top:-14px;left:38%;width:92px;height:30px;background:#ffffffb8;border:1px solid #0001;transform:rotate(3deg)}
.fotos{display:flex;gap:10px}.fotos span{width:74px}
h2{font:400 34px/40px 'Gochi Hand';margin-top:6px}
.colado p,.bilhete p{line-height:26px;margin:4px 0 10px}
dl{display:flex;flex-wrap:wrap;gap:4px 20px;line-height:26px}dt{font-size:17px;opacity:.85}dd{font-size:23px}
.bilhete{position:relative;max-width:460px}
.bilhete .bt{margin-right:20px;color:#e0352b}
.av{width:120px;fill:none;stroke:#2348b8;stroke-width:2.6;stroke-linejoin:round;margin:12px 0 0 auto}
footer{font-size:18px}
@media(min-width:800px){.folha{padding:0 60px 60px 150px;background:linear-gradient(90deg,#0000 119px,#f0837b 119px 121px,#0000 121px),repeating-linear-gradient(#0000 0 24px,#b9cdf0 24px 25px,#0000 25px 32px),#fdfdfb}.folha::before{left:16px;width:14px;background-size:14px 192px}
.leg{left:-112px;width:92px}.n{padding-left:0}.slot{padding-left:0;gap:8px 28px}.it{width:112px}
.n em{position:absolute;right:0;top:8px;font-size:26px}.dupla{grid-template-columns:1fr 1fr;align-items:center}}`,
  })
}
