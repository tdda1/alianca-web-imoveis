(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, cel = matchMedia('(max-aspect-ratio:4/5)').matches;
matchMedia('(max-aspect-ratio:4/5)').addEventListener('change', () => location.reload());
const T = window.IMOVEIS, B = window.BAIRROS, IMG = '../img/predio/';
/* imoveis com visita em 3D no ar: ganham a etiqueta e abrem a lista */
const TRES = new Set(['8736','8662','9298']), tres = x => TRES.has(x.c);
const ETQ = '<span class="etq"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 20.6 7.3v9.4L12 21.4 3.4 16.7V7.3ZM3.4 7.3 12 12l8.6-4.7M12 12v9.4"/></svg>Visita em 3D</span>';
const rs = (v, c) => 'R$ ' + v.toLocaleString('pt-BR', c ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
const curto = v => v >= 1e6 ? 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : v >= 1e5 ? 'R$ ' + Math.round(v / 1e3) + ' mil' : rs(v);
const num = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 });

/* o andar: onde cada janela fica, em metros */
const MOD = cel ? { L: 3.7, a: [[.3, 3.4]], b: [[.95, 3.4]], c: [[.3, 2.75]] } : { L: 11, A: [[.5, 6.2], [7.05, 10]], B: [[.5, 3.15], [4.35, 10]], C: [[.5, 4.45], [5.75, 10]], D: [[.5, 3.75], [4.25, 7], [7.5, 10]] };
const arq = (m, k) => `${IMG}${cel ? 'c' : ''}${m}-${k}.webp`;
$('.terraco').src = arq(cel ? 't' : 'T', 'n');

/* a escolha */
const OP = { a: 'alugar', v: 'comprar' };
const TIPO = { apartamento: ['um', 'apartamento', 'apartamentos'], casa: ['uma', 'casa', 'casas'], cobertura: ['uma', 'cobertura', 'coberturas'], comercial: ['um', 'ponto comercial', 'pontos comerciais'], terreno: ['um', 'terreno', 'terrenos'], tudo: ['um', 'imóvel', 'imóveis'] };
const QT = { 0: 'de qualquer tamanho', 1: 'com 1 quarto ou mais', 2: 'com 2 quartos ou mais', 3: 'com 3 quartos ou mais', 4: 'com 4 quartos ou mais' };
const U = new URLSearchParams(location.search);
const st = { o: U.get('op') === 'venda' ? 'v' : 'a', t: TIPO[U.get('tipo')] ? U.get('tipo') : 'apartamento', q: 0, b: new Set(B[U.get('bairro')] ? [U.get('bairro')] : []), de: 0, ate: 1000, cresce: false, mais: false, y: U.get('vista') === 'mar', h: U.get('mobiliado') === 'sim', mes: U.get('op') === 'venda' ? 0 : Math.max(0, +U.get('mes') || 0) };
const serve = (x, s) => x.o === s.o && (s.t === 'tudo' || x.t === s.t) && x.q >= s.q && (!s.b.size || s.b.has(x.b)) && (!s.y || x.y) && (!s.h || x.h) && (!s.mes || (x.m || x.p) <= s.mes);
const ESC = {}; const escala = () => { const p = T.filter(x => serve(x, { ...st, q: 0, b: new Set })).map(x => x.p); ESC[st.o] = p.length ? [Math.min(...p) * .985, Math.max(...p) * 1.015] : [1000, 10000]; }; const refaz = () => { st.de = 0; st.ate = 1000; escala(); };
const valor = u => { const [a, b] = ESC[st.o], v = a * Math.pow(b / a, u / 1000), p = v < 3000 ? 100 : v < 1e4 ? 250 : v < 1e5 ? 1000 : v < 1e6 ? 10000 : 100000; return (u <= 0 ? Math.floor(v / p) : u >= 1000 ? Math.ceil(v / p) : Math.round(v / p)) * p; };
const posi = v => { const [a, b] = ESC[st.o]; return Math.max(0, Math.min(1000, 1000 * Math.log(v / a) / Math.log(b / a))); };
const cabe = x => { const p = posi(x.p); return (st.de <= 0 || p >= st.de - .5) && (st.ate >= 1000 || p <= st.ate + .5); };

/* a frase */
const LISTA = { o: Object.keys(OP), t: Object.keys(TIPO), q: Object.keys(QT) };
const nome = (c, v) => c === 'o' ? OP[v] : c === 't' ? TIPO[v][1] : QT[v];
const caixas = $$('.troca'), SQ = new Set(['terreno', 'comercial']);
const fecha = m => caixas.forEach(x => { if (x !== m) { x.classList.remove('aberta'); $('button', x).setAttribute('aria-expanded', 'false'); } });
addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
for (const x of caixas) {
  const c = x.dataset.c, rot = { o: 'Alugar ou comprar', t: 'Tipo de imóvel', q: 'Quartos' }[c];
  x.innerHTML = `<button type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="l-${c}">.</button><ul id="l-${c}" role="listbox" tabindex="-1" aria-label="${rot}">${LISTA[c].map(v => `<li role="option" id="o-${c}-${v}" data-v="${v}">${nome(c, v)}<b></b></li>`).join('')}</ul>`;
  const bt = $('button', x), ul = $('ul', x), li = $$('li', x); let f = 0;
  const foco = i => { f = (i + li.length) % li.length; li.forEach((l, j) => l.classList.toggle('foco', j === f)); ul.setAttribute('aria-activedescendant', li[f].id); };
  const escolhe = v => { st[c] = c === 'q' ? +v : v; if (SQ.has(st.t)) st.q = 0; if (st.o === 'v') st.mes = 0; if (c !== 'q' && !T.some(i => serve(i, st))) st.b.clear(); if (!T.some(i => serve(i, st))) { st.y = st.h = false; st.mes = 0; } if (c !== 'q') refaz(); fecha(); muda(); bt.focus({ preventScroll: true }); };
  bt.onclick = () => { const a = !x.classList.contains('aberta'); fecha(x); x.classList.toggle('aberta', a); bt.setAttribute('aria-expanded', a); if (a) { foco(li.findIndex(l => l.getAttribute('aria-selected') === 'true')); ul.focus({ preventScroll: true }); } };
  ul.onclick = e => { const l = e.target.closest('li'); if (l) escolhe(l.dataset.v); };
  ul.onkeydown = e => { const k = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); foco(f + k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolhe(li[f].dataset.v); } else if (e.key === 'Escape') { fecha(); bt.focus(); } else if (e.key === 'Tab') fecha(); };
}
addEventListener('pointerdown', e => { if (!e.target.closest('.troca')) fecha(); });
/* o que veio da pagina inicial (vista, mobilia, valor do mes) entra na frase; um toque retira */
const caixaX = $('#extras'), extras = () => [st.y && ['y', 'com vista para o mar'], st.h && ['h', 'mobiliado'], st.mes && ['mes', `até ${rs(st.mes)} no mês`]].filter(Boolean);
caixaX.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.x; st[k] = k === 'mes' ? 0 : false; refaz(); muda(); $('button', caixaX)?.focus({ preventScroll: true }); };
const caixaB = $('#bairros');
caixaB.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.br')) { e.preventDefault(); const k = e.target.dataset.b; e.target.click(); $(`.br[data-b="${k}"]`)?.focus(); } };
caixaB.onclick = e => { const b = e.target.closest('.br'); if (!b) return; if (b.dataset.b) { st.b.has(b.dataset.b) ? st.b.delete(b.dataset.b) : st.b.add(b.dataset.b); } else st.mais = !st.mais; muda(); };
function frase() {
  $('[data-um]').textContent = TIPO[st.t][0];
  caixas[2].hidden = SQ.has(st.t);
  for (const x of caixas) { const c = x.dataset.c; $('button', x).firstChild.data = nome(c, st[c]); $$('li', x).forEach(li => { const v = c === 'q' ? +li.dataset.v : li.dataset.v, s = { ...st, [c]: v }; if (c !== 'q') s.b = new Set; const n = T.filter(i => serve(i, s)).length; li.setAttribute('aria-selected', v === st[c]); li.classList.toggle('zero', !n); $('b', li).textContent = n; }); }
  const n = {}, s = { ...st, b: new Set }; for (const x of T) if (serve(x, s) && cabe(x)) n[x.b] = (n[x.b] || 0) + 1; for (const b of st.b) n[b] ||= 0;
  const o = Object.keys(n).sort((a, b) => n[b] - n[a]), max = cel ? 6 : 8, v = st.mais || o.length <= max + 1 ? o : [...new Set([...o.slice(0, max), ...st.b])];
  const it = v.map(b => `${B[b][0]} <span role="button" tabindex="0" class="br" data-b="${b}" aria-pressed="${st.b.has(b)}">${B[b][1].replace(/((?:\S+ )?\S+)$/, '<i>$1<b>' + n[b] + '</b></i>')}</span>`);
  const resto = o.length - v.length; if (resto > 0) it.push(`em <span role="button" tabindex="0" class="br" aria-pressed="false">mais <b class="lin">${resto}</b> bairros</span>`);
  caixaB.classList.toggle('algum', st.b.size > 0);
  caixaB.innerHTML = it.map((x, i) => i < it.length - 2 ? x.replace('</b></i>', '</b><u>,</u></i>') + ' ' : x + (i === it.length - 2 ? ' ou ' : '')).join('') || 'em Vila Velha';
  caixaX.innerHTML = extras().map(([k, t]) => ` <button type="button" class="ex" data-x="${k}" aria-label="${t}. Retirar da busca">${t.replace(/R\$\s?[\d.]+/, '<b>$&</b>')}<i aria-hidden="true"></i></button>`).join('');
}

/* a cidade dos valores: cada janela acesa e um imovel */
const tela = $('#torres'), c = tela.getContext('2d'), FX = cel ? 13 : 26, X0 = cel ? .07 : .155, X1 = cel ? .93 : .745;
let W = 0, H = 0, torres = [], vivos = [];
const caixaT = () => { torres = Array.from({ length: FX }, () => []); for (const x of T) if (serve(x, st)) torres[Math.min(FX - 1, Math.floor(posi(x.p) / 1000 * FX))].push(x); torres.forEach(t => t.sort((a, b) => a.p - b.p)); };
const acaso = i => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
function pinta() {
  const e = Math.min(2, devicePixelRatio || 1); W = tela.offsetWidth; H = tela.offsetHeight; tela.width = W * e; tela.height = H * e; c.setTransform(e, 0, 0, e, 0, 0); c.clearRect(0, 0, W, H);
  const laje = W * (cel ? .0608 : .0202), base = H - laje, larg = (X1 - X0) * W / FX, max = Math.max(...torres.map(t => t.length), 1);
  /* ao fundo, a silhueta da orla */
  for (let k = 0; k < 2; k++) { c.fillStyle = k ? '#1d3866' : '#335787'; c.globalAlpha = k ? .9 : .7; const l = W / (cel ? 15 : 34); for (let i = -1; i < W / l + 1; i++) { const r = acaso(i + k * 60 + 3), h = H * (.10 + .20 * r * r) * (k ? .82 : 1.25); c.fillRect(i * l + r * l * .3, base - h, l * (.55 + .4 * acaso(i + 9 + k * 40)), h + laje); } } c.globalAlpha = 1;
  const col = cel ? 3 : 2, fil = Math.ceil(max / col), teto = Math.min(H, tela.getBoundingClientRect().bottom - $('.frase').getBoundingClientRect().bottom) - laje - (cel ? 52 : 60), alto = Math.max(3, Math.min((teto - (cel ? 78 : 76)) / (fil + 1.1), cel ? 17 : 32)), jw = (larg * .84) / (col + .6);
  torres.forEach((t, i) => {
    if (!t.length) return; const x = X0 * W + i * larg + larg * .08, w = larg * .84, f = Math.ceil(t.length / col), h = (f + 1.1) * alto + (cel ? 78 : 76); const g = c.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, '#0a1a3f'); g.addColorStop(1, '#0c1c40'); c.fillStyle = g; c.fillRect(x, base - h, w, h + laje); c.fillStyle = '#3d5f92'; c.fillRect(x, base - h, w, 1);
    t.forEach((m, j) => { const ok = cabe(m), cx = x + jw * (.3 + j % col) + jw * .16, cy = base - h + alto * (.75 + Math.floor(j / col)); if (ok) { c.fillStyle = '#ffb25e'; c.globalAlpha = .2; c.fillRect(cx - 3, cy - 3, jw * .68 + 6, alto * .62 + 6); c.globalAlpha = .82 + .18 * acaso(+m.c); c.fillStyle = acaso(+m.c + 5) > .4 ? '#ffcf95' : '#ffbe73'; } else c.fillStyle = '#1c315c'; c.fillRect(cx, cy, jw * .68, alto * .62); c.globalAlpha = 1; });
  });
  const max2 = Math.max(...torres.map(t => t.length ? (Math.ceil(t.length / col) + 1.1) * alto + (cel ? 78 : 76) : 0));
  const fx = $('.faixa'); fx.style.setProperty('--i', X0 * W + 'px'); fx.style.setProperty('--l', (X1 - X0) * W + 'px'); { const alt = Math.min(Math.max(max2 + 34, cel ? W * .44 : 0), H); fx.style.setProperty('--alt', alt + 'px'); fx.style.setProperty('--altn', alt); }
}
const pontas = [$('.ponta.de'), $('.ponta.ate')];
function pontasPoe() {
  const W = innerWidth, X = [st.de, st.ate].map(v => (X0 + (X1 - X0) * v / 1000) * W), sp = pontas.map(p => $('span', p));
  pontas.forEach((p, i) => { const v = i ? st.ate : st.de; p.style.setProperty('--x', X[i] + 'px'); $('b', p).textContent = curto(valor(v)); $('input', p).value = v; $('input', p).setAttribute('aria-valuetext', rs(valor(v))); });
  /* de que lado do fio cada valor fica: nunca um sobre o outro, nem sobre o fio do vizinho; sem espaco, um sobe uma linha */
  const w = sp.map(e => e.offsetWidth), vao = (i, e) => e ? [X[i] - w[i], X[i]] : [X[i], X[i] + w[i]], dentro = ([a, z]) => a >= 4 && z <= W - 4;
  const livre = (e0, e1) => { const a = vao(0, e0), z = vao(1, e1); return dentro(a) && dentro(z) && (a[1] + 12 <= z[0] || z[1] + 12 <= a[0]) && !(X[1] > a[0] - 6 && X[1] < a[1] + 6) && !(X[0] > z[0] - 6 && X[0] < z[1] + 6); };
  const passa = (i, e) => { const [a, z] = vao(i, e), o = X[1 - i]; return !(o > a - 6 && o < z + 6); };
  let e = [[0, X[1] > W * .5 ? 1 : 0], [1, 0], [0, 0], [1, 1]].find(l => livre(...l)), sobe = [0, 0];
  if (!e) { const op = [[1, 0], [0, 0], [1, 1], [0, 1]].filter(l => dentro(vao(0, l[0])) && dentro(vao(1, l[1]))); /* o de baixo nao pode ser cortado pelo fio do de cima */
    if ((e = op.find(l => passa(1, l[1])))) sobe = [1, 0]; else if ((e = op.find(l => passa(0, l[0])))) sobe = [0, 1]; else { e = op[0] || [0, 1]; sobe = [1, 0]; } }
  pontas.forEach((p, i) => { p.classList.toggle('vira', !!e[i]); p.style.setProperty('--off', e[i] ? -w[i] + 'px' : '0px'); p.style.setProperty('--sobe', sobe[i] ? '1' : '0'); });
}
let espera = 0;
pontas.forEach((p, i) => $('input', p).addEventListener('input', e => { const v = +e.target.value; if (i) st.ate = Math.max(v, st.de + 60); else st.de = Math.min(v, st.ate - 60); pontasPoe(); pinta(); clearTimeout(espera); espera = setTimeout(() => { frase(); andares(); }, 160); }));

/* os andares */
const caixa = $('#andares'), obs = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; obs.unobserve(e.target); acende(e.target); }), { rootMargin: '0px 0px -8% 0px' });
const acende = a => { $$('img[data-s]', a).forEach(i => { i.src = i.dataset.s; }); $$('.jan', a).forEach((j, k) => { const im = $('img', j), ok = () => setTimeout(() => j.classList.add('pr'), calmo ? 0 : 160 + k * 260); im.complete && im.naturalWidth ? ok() : im.onload = ok; }); requestAnimationFrame(() => a.classList.add('on')); };
const perto = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { $$('img[data-s]', e.target).forEach(i => { i.src = i.dataset.s; i.removeAttribute('data-s'); }); perto.unobserve(e.target); } }), { rootMargin: '90% 0px 90% 0px' });
const ficha = x => { const n = []; if (x.a) n.push(`<span><b>${num(x.a)}</b> m²</span>`); if (x.q) n.push(`<span><b>${x.q}</b> ${x.q > 1 ? 'quartos' : 'quarto'}</span>`); if (x.v) n.push(`<span><b>${x.v}</b> ${x.v > 1 ? 'vagas' : 'vaga'}</span>`); return n.join(''); };
const mes = x => x.o === 'a' ? (x.m > x.p ? `total ${rs(x.m)}` : '') : x.k ? `cond. ${rs(x.k)}` : '';
function corta(L) {
  const F = []; let i = 0, ant = '';
  while (i < L.length) {
    const op = Object.keys(MOD).filter(m => m !== 'L' && m !== ant && MOD[m].length <= L.length - i + (L.length < 3 ? 2 : 0));
    let mel = null; for (const m of op.length ? op : Object.keys(MOD).filter(m => m !== 'L')) { let s = 0; MOD[m].forEach(([a, b], k) => { const x = L[i + k]; if (!x) { s += 1.2; return; } s += Math.abs(Math.log((b - a) / 2.92 / x.r)); }); s /= MOD[m].length; if (!mel || s < mel[0]) mel = [s, m]; }
    F.push([mel[1], L.slice(i, i + MOD[mel[1]].length)]); i += MOD[mel[1]].length; ant = mel[1];
  } return F;
}
function andares() {
  vivos = T.filter(x => serve(x, st) && cabe(x)).sort((a, b) => tres(b) - tres(a) || (st.cresce ? 1 : -1) * (a.p - b.p));
  const n = vivos.length, t = TIPO[st.t]; $('#total').innerHTML = n ? `<b>${n}</b> ${t[n > 1 ? 2 : 1]} ${st.o === 'a' ? 'para alugar' : 'à venda'}` : 'Nenhuma janela acesa'; $('#ordem').textContent = st.cresce ? 'do menor valor' : 'do maior valor'; $('#ordem').hidden = n < 2; $('#ordem').setAttribute('aria-label', st.cresce ? 'Em ordem do menor valor. Trocar para o maior' : 'Em ordem do maior valor. Trocar para o menor');
  obs.disconnect(); perto.disconnect();
  caixa.innerHTML = n ? corta(vivos).map(([m, L]) => {
    const pos = (x, k) => { const [a, b] = MOD[m][k]; return `left:${(a / MOD.L * 100).toFixed(2)}%;width:${((b - a) / MOD.L * 100).toFixed(2)}%`; };
    return `<div class="andar">${L.map((x, k) => `<a class="jan" tabindex="-1" aria-hidden="true" href="#${x.c}" data-c="${x.c}" style="${pos(x, k)}"><img data-s="capas/${x.c}.webp" alt="">${tres(x) ? ETQ : ''}</a>`).join('')}<img data-s="${arq(m, 'n')}" alt=""><img class="l" data-s="${arq(m, 'l')}" alt=""></div><div class="laje">${L.map((x, k) => `<a class="dados" href="#${x.c}" data-c="${x.c}" style="${pos(x, k)}"><span><span class="preco">${rs(x.p)}</span><span class="bai">${B[x.b][1]}</span></span><span><span class="n">${ficha(x) || x.n}</span><span class="m">${mes(x)}</span></span>${tres(x) ? '<span class="so">Tem visita em 3D</span>' : ''}</a>`).join('')}</div>`;
  }).join('') : `<div class="vazio"><p class="g">Aqui não tem janela acesa agora. Abra o valor ou escolha outro bairro.</p></div>`;
  $$('.andar', caixa).forEach(a => { perto.observe(a); obs.observe(a); }); mede(); anda();
}
$('#ordem').onclick = () => { st.cresce = !st.cresce; andares(); };
$('#cod').onsubmit = e => { e.preventDefault(); const v = $('#cod input').value.trim(), x = T.find(i => i.c === v); $('#cod').classList.toggle('nao', !x); if (x) location.hash = x.c; };
/* o elevador: o valor do andar em que voce esta */
const lift = $('.lift'), cab = $('.lift .cab'), pr = $('#predio'); let marcas = [], leva = 0;
const mede = () => { marcas = $$('#andares>.laje').map((l, i) => [l.offsetTop + pr.offsetTop - innerHeight * .75, vivos.length ? $('.preco', l).textContent : '']); };
const trilho = () => innerHeight - 84 - 32 - 44;
function anda() { const y = scrollY, a = pr.offsetTop + 70, z = document.documentElement.scrollHeight - innerHeight; lift.classList.toggle('on', y > a && vivos.length > 0); if (!marcas.length) return; let k = 0; while (k < marcas.length - 1 && marcas[k][0] < y) k++; if (cab.textContent !== marcas[k][1]) cab.textContent = marcas[k][1]; const p = Math.max(0, Math.min(1, (y - a) / (z - a))); lift.style.setProperty('--p', p.toFixed(4)); if (!cel) cab.style.transform = `translate3d(0,${(p * trilho()).toFixed(1)}px,0)`; }
let q1 = 0; addEventListener('scroll', () => { q1 ||= requestAnimationFrame(() => { q1 = 0; anda(); }); }, { passive: true });
cab.onpointerdown = e => { leva = e.clientY - cab.getBoundingClientRect().top; cab.setPointerCapture(e.pointerId); lift.classList.add('leva'); };
cab.onpointermove = e => { if (!lift.classList.contains('leva')) return; const a = pr.offsetTop + 70, z = document.documentElement.scrollHeight - innerHeight, p = Math.max(0, Math.min(1, (e.clientY - leva - 84) / trilho())); scrollTo(0, a + 2 + p * (z - a - 2)); };
cab.onpointerup = cab.onpointercancel = () => lift.classList.remove('leva');
$('.lift .volta').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); };

/* entrar na janela */
const dl = $('#dentro'), ZAP = { a: 'https://wa.me/5527997560299?text=', v: 'https://wa.me/5527997735432?text=' }; let onde = null;
const linha = (n, v, k = '') => `<div class="${k}"><dt>${n}</dt><dd>${v}</dd></div>`;
function monta(x) {
  const [pre, bn] = B[x.b], al = x.o === 'a', i = vivos.indexOf(x), pv = i >= 0 ? vivos[i + 1] : null;
  const k = []; if (x.a) k.push([num(x.a), 'm²']); if (x.q) k.push([x.q, x.q > 1 ? 'quartos' : 'quarto']); if (x.s) k.push([x.s, x.s > 1 ? 'suítes' : 'suíte']); if (x.w) k.push([x.w, x.w > 1 ? 'banheiros' : 'banheiro']); if (x.v) k.push([x.v, x.v > 1 ? 'vagas' : 'vaga']);
  const conta = al ? linha('Aluguel', rs(x.p, 1)) + (x.k ? linha('Condomínio', rs(x.k, 1)) : '') + (x.i ? linha('Parcela do IPTU', rs(x.i, 1)) : '') + (x.m > x.p ? linha('Por mês', rs(x.m), 'fim') : linha('Por mês', rs(x.p), 'fim')) : (x.k ? linha('Condomínio por mês', rs(x.k, 1)) : '') + (x.i ? linha('Parcela do IPTU', rs(x.i, 1)) : '') + linha('Valor', rs(x.p), 'fim');
  dl.innerHTML = `<div class="sai"><button class="fio" type="button" data-sai>Voltar ao prédio</button><span>Código ${x.c}</span></div>
  <div class="ini"><figure><img src="capas/${x.c}.webp" alt="${x.n} ${pre} ${bn}"></figure><div>${tres(x) ? `<a class="tres" href="../imovel/${x.c}/">${ETQ}<b>Entrar e andar pelo imóvel</b></a>` : ''}<h2 class="g">${bn}</h2><p class="tp">${x.n} ${al ? 'para alugar' : 'à venda'}</p><div class="num">${k.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('')}</div><dl class="conta">${conta}</dl><a class="ver" target="_blank" rel="noopener" href="${ZAP[x.o]}${encodeURIComponent(`Olá! Quero visitar o imóvel de código ${x.c}, ${pre} ${bn}.`)}">Quero visitar</a></div></div>
  <div class="txt" hidden><div></div><ul></ul></div><div class="fts"></div>${pv ? `<a class="prox" href="#${pv.c}" data-c="${pv.c}"><p class="g">A janela ao lado fica ${B[pv.b][0]} ${B[pv.b][1]}</p><span>${rs(pv.p)}</span></a>` : ''}`;
  dl.setAttribute('aria-label', `${x.n} ${pre} ${bn}, código ${x.c}`); dl.scrollTop = 0;
  fetch(`ficha/${x.c}.json`).then(r => r.json()).then(f => {
    if (onde !== x) return; const tx = $('.txt', dl); for (const t of f.d) { const p = document.createElement('p'); p.textContent = t; if (!tx.firstElementChild.children.length && t.length < 90 && !/\d/.test(t)) p.className = 'g abre'; tx.firstElementChild.append(p); }
    for (const z of f.i) { const l = document.createElement('li'); l.textContent = z; tx.lastElementChild.append(l); }
    if (!tx.lastElementChild.children.length) tx.lastElementChild.remove(); tx.hidden = !f.d.length;
    const g = $('.fts', dl); f.f.slice(1, 11).forEach((u, j) => { const fg = document.createElement('figure'), im = new Image; im.loading = 'lazy'; im.decoding = 'async'; im.referrerPolicy = 'no-referrer'; im.alt = `Foto ${j + 2} do imóvel`; im.onerror = () => fg.remove(); im.src = u; fg.append(im); g.append(fg); });
  }).catch(() => {});
}
function entra(x, de) {
  onde = x; monta(x); const r = de && de.getBoundingClientRect(), vis = r && r.bottom > 0 && r.top < innerHeight && !calmo;
  if (!dl.open) { dl.classList.remove('vai', 'cheia'); dl.style.setProperty('--c', vis ? `${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px` : '0 0 0 0'); dl.showModal(); dl.tabIndex = -1; dl.focus({ preventScroll: true }); document.documentElement.style.overflow = 'hidden'; dl.offsetTop; dl.classList.add('vai', 'cheia'); }
}
function sai() { if (!dl.open) return; const j = $(`.jan[data-c="${onde?.c}"]`), fim = () => { dl.close(); document.documentElement.style.overflow = ''; $(`.dados[data-c="${onde?.c}"]`)?.focus({ preventScroll: true }); onde = null; };
  document.documentElement.style.overflow = ''; const r = j?.getBoundingClientRect(); if (calmo || !r || r.bottom < 0 || r.top > innerHeight) return fim();
  dl.style.setProperty('--c', `${Math.max(0, r.top)}px ${innerWidth - r.right}px ${Math.max(0, innerHeight - r.bottom)}px ${r.left}px`); dl.classList.remove('cheia'); setTimeout(fim, 760); }
dl.addEventListener('cancel', e => { e.preventDefault(); history.length > 1 && location.hash ? history.back() : sai(); });
dl.onclick = e => { if (e.target.closest('[data-sai]')) { if (dentroDaqui) history.back(); else { history.replaceState(null, '', location.pathname + location.search); sai(); } } };
let dentroDaqui = false;
const rota = () => { const x = T.find(i => i.c === location.hash.slice(1)); if (x) { entra(x, $(`.jan[data-c="${x.c}"]`)); } else sai(); };
addEventListener('hashchange', () => { dentroDaqui = !!location.hash; rota(); });

function muda() { frase(); caixaT(); pinta(); pontasPoe(); andares(); const u = new URLSearchParams(); u.set('op', st.o === 'a' ? 'aluguel' : 'venda'); u.set('tipo', st.t); if (st.b.size === 1) u.set('bairro', [...st.b][0]); if (st.y) u.set('vista', 'mar'); if (st.h) u.set('mobiliado', 'sim'); if (st.mes) u.set('mes', st.mes); history.replaceState(null, '', '?' + u + location.hash); }

/* a foto fica atras do vidro: anda um pouco mais devagar que a parede */
if (!calmo) { let pede = 0; const vaga = () => { pede = 0; const h = innerHeight; for (const j of $$('.jan.pr')) { const r = j.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) continue; $('img', j).style.transform = `translate3d(0,${(((r.top + r.height / 2) / h - .5) * -r.height * .11).toFixed(1)}px,0)`; } }; addEventListener('scroll', () => { pede ||= requestAnimationFrame(vaga); }, { passive: true }); }
new ResizeObserver(() => { pinta(); pontasPoe(); mede(); }).observe(tela);
escala(); muda(); rota(); document.fonts?.ready.then(() => { pinta(); pontasPoe(); });
})();
