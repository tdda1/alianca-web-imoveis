(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = window.CONTAGEM.n;
$$('[data-n]').forEach(e => { if (N[e.dataset.n] != null) e.textContent = N[e.dataset.n]; });

/* a cidade: a luz das janelas acompanha o dedo ou o mouse; parada, passeia sozinha pela orla */
function cidade(q, rota, passeio, k) {
  const luz = $('.luz', q), acesa = $('.acesa', q), tela = $('canvas', q), c = tela.getContext('2d');
  let W = 0, H = 0, r = 0, px = passeio[0][0], py = passeio[0][1], ax = px, ay = py, mao = 0, vivo = false, t0 = 0, ida = 0;
  const comp = [0]; for (let i = 1; i < rota.length; i++) comp[i] = comp[i - 1] + Math.hypot(rota[i][0] - rota[i - 1][0], (rota[i][1] - rota[i - 1][1]) * k);
  const tot = comp[comp.length - 1];
  const onde = d => { let i = 1; while (i < comp.length - 1 && comp[i] < d) i++; const f = (d - comp[i - 1]) / (comp[i] - comp[i - 1] || 1), a = rota[i - 1], b = rota[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  const carros = Array.from({ length: 11 }, (_, i) => ({ d: (i * .618 % 1) * tot, v: (i % 2 ? 1 : -1) * (.75 + (i * .37 % 1) * .5) }));
  const mede = () => { W = q.offsetWidth; H = q.offsetHeight; r = luz.offsetWidth / 2; const e = Math.min(2, devicePixelRatio || 1); tela.width = W * e; tela.height = H * e; c.setTransform(e, 0, 0, e, 0, 0); };
  const pinta = () => { const x = ax * W - r, y = ay * H - r; luz.style.transform = `translate3d(${x}px,${y}px,0)`; acesa.style.transform = `translate3d(${-x}px,${-y}px,0)`; };
  const anda = t => {
    if (!vivo) return; const dt = Math.min(50, t - t0); t0 = t;
    if (t > mao) { ida += dt / 26000; const f = ida % 2, u = (f > 1 ? 2 - f : f), s = u * u * (3 - 2 * u) * (passeio.length - 1), i = Math.min(passeio.length - 2, s | 0), g = s - i; px = passeio[i][0] + (passeio[i + 1][0] - passeio[i][0]) * g; py = passeio[i][1] + (passeio[i + 1][1] - passeio[i][1]) * g; }
    const a = 1 - Math.pow(t > mao ? .982 : .88, dt / 16.7); ax += (px - ax) * a; ay += (py - ay) * a; pinta();
    c.clearRect(0, 0, W, H);
    for (const m of carros) {
      const p = onde(m.d), e = 1000 / Math.max(220, p[2]); m.d += m.v * e * dt * .000012 * (k > 1.5 ? 1.7 : 1); if (m.d > tot) m.d = 0; if (m.d < 0) m.d = tot;
      const R = Math.max(1, 1.5 * e * W / 1440 * (k > 1.5 ? 2.4 : 1)), x = p[0] * W, y = p[1] * H + (m.v > 0 ? R * .8 : -R * .8);
      c.fillStyle = m.v > 0 ? '#ff5a3c' : '#fff6e2'; c.globalAlpha = .22; c.beginPath(); c.arc(x, y, R * 2.7, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    }
    requestAnimationFrame(anda);
  };
  mede(); pinta(); new ResizeObserver(() => { mede(); pinta(); }).observe(q);
  const alvo = q.parentElement;
  const segue = e => { const b = q.getBoundingClientRect(); px = (e.clientX - b.left) / W; py = (e.clientY - b.top) / H; mao = performance.now() + (e.pointerType === 'mouse' ? 1600 : 1100); };
  alvo.addEventListener('pointermove', segue, { passive: true }); alvo.addEventListener('pointerdown', segue, { passive: true });
  if (calmo) { ax = px = passeio[2][0]; ay = py = passeio[2][1]; pinta(); return { vai() {} }; }
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !vivo) { vivo = true; t0 = performance.now(); requestAnimationFrame(anda); } else if (!v) vivo = false; }).observe(q);
  return { vai(x, y) { px = x; py = y; mao = performance.now() + 2600; } };
}
const alto = matchMedia('(max-aspect-ratio:4/5),(max-width:760px)'), R = window.ROTAS;
const monta = () => alto.matches
  ? cidade($('[data-cidade=abre]'), R.cel.orla, [[.12, .7], [.3, .62], [.45, .55], [.7, .49], [.9, .47]], 2.16)
  : cidade($('[data-cidade=abre]'), R.pc.orla, [[.06, .74], [.22, .64], [.42, .59], [.66, .55], [.9, .53]], .625);
const abre = monta(); alto.addEventListener('change', () => location.reload());

/* a busca em uma frase */
const OP = { aluguel: 'alugar', venda: 'comprar' };
const TIPO = { apartamento: ['um', 'apartamento', 'apartamentos'], casa: ['uma', 'casa', 'casas'], cobertura: ['uma', 'cobertura', 'coberturas'], comercial: ['um', 'ponto comercial', 'pontos comerciais'], tudo: ['um', 'imóvel', 'imóveis'] };
const BAIRRO = { 'praia-da-costa': ['na', 'Praia da Costa'], itapua: ['em', 'Itapuã'], 'praia-de-itaparica': ['na', 'Praia de Itaparica'], 'praia-das-gaivotas': ['na', 'Praia das Gaivotas'], 'coqueiral-de-itaparica': ['em', 'Coqueiral de Itaparica'], todos: ['em', 'qualquer bairro'] };
const LUZ = alto.matches ? { 'praia-da-costa': [.8, .47], itapua: [.12, .72], 'praia-de-itaparica': [.05, .85] } : { 'praia-da-costa': [.6, .56], itapua: [.1, .72], 'praia-de-itaparica': [.02, .82] };
const st = { op: 'aluguel', tipo: 'apartamento', bairro: 'praia-da-costa' };
const conta = o => { const s = { ...st, ...o }; return N[`${s.op}/${s.tipo}/${s.bairro}`] || 0; };
const LISTA = { op: Object.keys(OP), tipo: Object.keys(TIPO), bairro: Object.keys(BAIRRO) };
const nome = (c, v) => c === 'op' ? OP[v] : c === 'tipo' ? TIPO[v][1] : BAIRRO[v][1];
const caixas = $$('.troca');
function frase() {
  $('[data-um]').textContent = TIPO[st.tipo][0]; $('[data-em]').textContent = BAIRRO[st.bairro][0];
  for (const x of caixas) { const c = x.dataset.c; $('button', x).firstChild.data = nome(c, st[c]); $$('li', x).forEach(li => { const v = li.dataset.v, n = conta({ [c]: v }); li.setAttribute('aria-selected', v === st[c]); li.classList.toggle('zero', !n); $('b', li).textContent = n; }); }
  const n = conta({}), fim = st.op === 'aluguel' ? 'para alugar' : 'à venda', b = st.bairro === 'todos' ? '' : '&bairro=' + st.bairro;
  $('[data-resp]').textContent = n ? `${n} ${TIPO[st.tipo][n > 1 ? 2 : 1]} ${fim}` : `Sem ${TIPO[st.tipo][1]} ${fim} aqui agora`;
  const v = $('[data-ver]'); v.textContent = n ? 'Ver agora' : 'Ver o bairro todo'; v.href = `imoveis/?op=${st.op}&tipo=${n ? st.tipo : 'tudo'}${b}`;
}
const fecha = m => caixas.forEach(x => { if (x !== m) { x.classList.remove('aberta'); $('button', x).setAttribute('aria-expanded', 'false'); } });
for (const x of caixas) {
  const c = x.dataset.c, rot = { op: 'Alugar ou comprar', tipo: 'Tipo de imóvel', bairro: 'Bairro' }[c];
  x.innerHTML = `<button type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="l-${c}">.</button><ul id="l-${c}" role="listbox" tabindex="-1" aria-label="${rot}">${LISTA[c].map(v => `<li role="option" id="o-${c}-${v}" data-v="${v}">${nome(c, v)}<b></b></li>`).join('')}</ul>`;
  const bt = $('button', x), ul = $('ul', x), li = $$('li', x); let f = 0;
  const foco = i => { f = (i + li.length) % li.length; li.forEach((l, j) => l.classList.toggle('foco', j === f)); ul.setAttribute('aria-activedescendant', li[f].id); };
  const escolhe = v => { st[c] = v; frase(); fecha(); bt.focus({ preventScroll: true }); const p = LUZ[st.bairro]; if (p) abre.vai(...p); };
  bt.onclick = () => { const a = !x.classList.contains('aberta'); fecha(x); x.classList.toggle('aberta', a); bt.setAttribute('aria-expanded', a); if (a) { foco(LISTA[c].indexOf(st[c])); ul.focus({ preventScroll: true }); } };
  ul.onclick = e => { const l = e.target.closest('li'); if (l) escolhe(l.dataset.v); };
  ul.onkeydown = e => { const k = e.key; if (k === 'ArrowDown') foco(f + 1); else if (k === 'ArrowUp') foco(f - 1); else if (k === 'Home') foco(0); else if (k === 'End') foco(-1); else if (k === 'Enter' || k === ' ') escolhe(li[f].dataset.v); else if (k === 'Escape') { fecha(); bt.focus(); } else return; e.preventDefault(); };
  x.addEventListener('focusout', e => { if (!x.contains(e.relatedTarget)) { x.classList.remove('aberta'); bt.setAttribute('aria-expanded', 'false'); } });
}
frase();
})();
