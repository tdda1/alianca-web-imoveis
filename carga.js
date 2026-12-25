/* Tela de carregamento: as janelas acendem conforme a página chega; a última se abre e a pessoa entra por ela.
   Só aparece para quem vem de fora. Nunca passa de 2,6 s, e um toque pula. */
(() => {
  const raiz = document.currentScript.src.replace(/carga\.js.*$/, ''), nav = performance.getEntriesByType('navigation')[0];
  if (document.referrer.startsWith(raiz) && nav?.type !== 'reload' || nav?.type === 'back_forward') return;
  try { if (parent !== window && parent.PAINEL_ALIANCA === 1) return; } catch { }
  const COL = 4, LIN = 6, SUA = 13, N = COL * LIN, MIN = 1150, MAX = 2600, calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `#carga{position:fixed;inset:0;z-index:9999;background:#00113a;display:grid;place-items:center;touch-action:none;cursor:default;overflow:hidden}
#carga .p{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:min(2.4vh,20px) min(1.8vh,15px);width:min(25vh,206px);padding:min(3vh,25px) min(2.6vh,22px) min(6vh,50px);border:1px solid #ffb25e8c;border-bottom:0}
#carga .p::after{content:"";position:absolute;left:-42%;right:-42%;bottom:0;height:1px;background:linear-gradient(90deg,#ffb25e00,#ffb25e 30%,#ffb25e 70%,#ffb25e00)}
#carga i{position:relative;aspect-ratio:5/7;border:1px solid #ffb25e59}
#carga i::after{content:"";position:absolute;inset:0;background:linear-gradient(#fff4e2,#ffc27d 62%,#f0a052);opacity:0;transition:opacity .38s}
#carga i.on::after{opacity:1}
#carga b{position:absolute;left:0;right:0;top:calc(100% + 20px);text-align:center;font:300 24px/1 Livvic,system-ui,sans-serif;color:#ffc27d;font-variant-numeric:tabular-nums}`;
  const el = document.createElement('div'); el.id = 'carga'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="p">${'<i></i>'.repeat(N)}<b>0%</b></div>`;
  document.head.append(css); document.body.prepend(el);
  const pre = el.firstChild, js = [...pre.querySelectorAll('i')], num = pre.lastChild, t0 = performance.now();
  // ordem espalhada, com a sua por último
  const ordem = js.map((_, i) => i).filter(i => i !== SUA).sort((a, b) => Math.sin(a * 78.2 + 1) - Math.sin(b * 78.2 + 1)); ordem.push(SUA);
  let feito = 0, total = 6, fim = false, nx = -1;
  const mais = () => { feito++; };
  for (const f of ['400 40px Italiana', '300 20px Livvic', '400 20px Livvic']) (document.fonts?.load(f) || Promise.resolve()).then(mais, mais);
  const imagens = () => { mais(); const l = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0; }); total = 4 + l.length; for (const i of l) i.complete ? mais() : (i.addEventListener('load', mais, { once: true }), i.addEventListener('error', mais, { once: true })); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', imagens, { once: true }) : imagens();
  const tira = () => { el.remove(); css.remove(); };
  const abre = () => {
    if (fim) return; fim = true; setTimeout(tira, 1300);
    ordem.forEach(i => js[i].classList.add('on')); num.textContent = '100%'; el.style.pointerEvents = 'none';
    if (calma || !el.animate) { el.style.transition = 'opacity .25s'; el.style.opacity = 0; return; }
    num.style.opacity = 0;
    const W = innerWidth, A = innerHeight, r = js[SUA].getBoundingClientRect(), q = pre.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const S = 1.04 * Math.max(2 * Math.max(cx, W - cx) / r.width, 2 * Math.max(cy, A - cy) / r.height), o = { duration: 820, easing: 'cubic-bezier(.62,.02,.24,1)', fill: 'forwards' };
    const furo = s => { const a = cx - r.width / 2 * s, b = cx + r.width / 2 * s, c = cy - r.height / 2 * s, d = cy + r.height / 2 * s; return `polygon(evenodd,0px 0px,${W}px 0px,${W}px ${A}px,0px ${A}px,0px 0px,${a}px ${c}px,${b}px ${c}px,${b}px ${d}px,${a}px ${d}px,${a}px ${c}px,0px 0px)`; };
    pre.style.transformOrigin = `${cx - q.left}px ${cy - q.top}px`;
    pre.animate([{ transform: 'scale(1)', opacity: 1 }, { opacity: 1, offset: .45 }, { transform: `scale(${S})`, opacity: 0 }], o);
    el.animate([{ clipPath: furo(1) }, { clipPath: furo(S) }], o).onfinish = tira;
  };
  // o prazo não depende da página: mesmo com tudo parado, a tela sai
  setTimeout(abre, MAX); el.addEventListener('click', abre); addEventListener('pagehide', tira);
  const passo = agora => {
    if (fim) return; const t = agora - t0, p = Math.max(0, Math.min(feito / total, t / MIN)), n = Math.floor(p * (N - 1));
    if (n !== nx) { nx = n; ordem.forEach((j, i) => js[j].classList.toggle('on', i < n)); num.textContent = Math.floor(p * 100) + '%'; }
    p >= 1 ? (js[SUA].classList.add('on'), num.textContent = '100%', setTimeout(abre, 260)) : requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
})();
