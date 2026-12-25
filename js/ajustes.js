/* Demonstração do painel: aplica, só neste navegador, o que foi trocado em /painel/.
   Quem nunca abriu o painel não tem nada guardado, e este arquivo não faz nada. */
(() => {
let d = null;
try {
  let dentro = false; try { dentro = parent !== window && parent.PAINEL_ALIANCA === 1; } catch { }
  d = JSON.parse(localStorage.getItem(dentro ? 'alianca-rascunho' : 'alianca-publicado'));
} catch { }
if (!d || !d.v) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, p = {}, ...f) => { const e = Object.assign(document.createElement(t), p); e.append(...f); return e; };
const foto = id => { try { return localStorage.getItem('alianca-foto-' + id); } catch { return null; } };
const boa = u => /^(https:\/\/|mailto:|tel:|[a-z0-9#])/i.test(u) && !/^(javascript|data|vbscript):/i.test(u);

/* 1. o cadastro */
if (window.IMOVEIS) {
  for (const x of window.IMOVEIS) { const m = d.im[x.c]; if (m) for (const k of ['p', 'k', 'i', 'm', 'y', 'h', 'r']) if (k in m) x[k] = m[k]; }
  window.IMOVEIS = window.IMOVEIS.filter(x => !d.im[x.c]?.fora).concat(d.novos.filter(x => !x.fora));
  const busca = window.fetch; window.fetch = (u, o) => { const c = /ficha\/(\w+)\.json/.exec(u)?.[1], n = c && d.novos.find(x => x.c === c); return n ? Promise.resolve(new Response(JSON.stringify({ d: n.d ? n.d.split(/\n+/) : [], i: [], f: [] }))) : busca(u, o); };
}
if (window.NUM && d.num) window.NUM = d.num;
if (window.CONTAGEM && d.cont) window.CONTAGEM = d.cont;

/* 2. telefones, e-mail e endereço, em qualquer página */
const pares = d.pares || [], sub = s => pares.reduce((t, [a, b]) => t.split(a).join(b), s);
const capas = {}; for (const [c, m] of Object.entries(d.im)) if (m.foto) capas[c] = m.foto; for (const n of d.novos) if (n.foto) capas[n.c] = n.foto;
const arruma = r => {
  if (r.nodeType === 3) { const t = sub(r.data); if (t !== r.data) r.data = t; return; }
  if (r.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(r.tagName)) return;
  const w = document.createTreeWalker(r, 5); let n = r;
  do {
    if (n.nodeType === 3) { const t = sub(n.data); if (t !== n.data && !/^(SCRIPT|STYLE)$/.test(n.parentNode?.tagName)) n.data = t; continue; }
    if (n.tagName === 'A') { const h = n.getAttribute('href') || '', t = sub(h); if (t !== h) n.setAttribute('href', t); }
    if (n.tagName === 'IMG') for (const k of ['src', 'data-s']) { const c = /capas\/(\w+)\.webp$/.exec(n.getAttribute(k) || '')?.[1], f = c && capas[c] && foto(capas[c]); if (f) n.setAttribute(k, f); }
  } while ((n = w.nextNode()));
};
if (pares.length || Object.keys(capas).length) {
  arruma(document.body);
  new MutationObserver(l => { for (const m of l) { if (m.type === 'attributes') arruma(m.target); else if (m.type === 'characterData') arruma(m.target); else m.addedNodes.forEach(arruma); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'src', 'data-s'], characterData: true });
}

/* o valor na abertura da visita em 3D */
{ const c = /imovel\/(\d+)\//.exec(location.pathname)?.[1], m = c && d.im[c], b = m && 'p' in m && $$('.intro b').find(b => /^R\$/.test(b.textContent)); if (b) b.textContent = 'R$\u00a0' + Math.round(m.venda ? m.p : m.m).toLocaleString('pt-BR'); }

/* 3. a página inicial */
if (!$('#primeiro')) return;
for (const [s, t] of Object.entries(d.textos)) { const e = $(s); if (e && t) e.textContent = t; }
for (const s of d.semQuadro) $(s)?.remove();
for (const [q, z] of Object.entries(d.quadros)) {
  const a = $(q); if (!a) continue; const x = z.x;
  if (x) { const l = $('a.ir', a); l.href = `imoveis/?op=${x.o === 'a' ? 'aluguel' : 'venda'}&tipo=${x.t}&bairro=${x.b}#${x.c}`; }
  const i = $('img', a), f = z.foto ? foto(z.foto) : x && x.nova ? foto(capas[x.c]) || `imoveis/capas/${x.c}.webp` : null; if (i && f) { i.src = f; i.alt = x ? `${x.n} ${x.e} ${x.bn}` : i.alt; }
}
if (d.links) {
  const u = $('.lista'); u.textContent = '';
  for (const l of d.links) {
    if (l.fora || !l.nome || !boa(l.url)) continue;
    const a = el('a', { href: l.url }); if (/^https:/.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
    const n = el('i'); l.nome.split(/(\d+)/).forEach(p => p && n.append(/^\d/.test(p) ? el('em', { textContent: p }) : p)); a.append(n);
    if (l.conta) { const b = el('b'); b.dataset.n = l.conta; a.append(el('span', {}, b)); } else if (l.nota) a.append(el('span', { textContent: l.nota }));
    u.append(el('li', {}, a));
  }
  if (pares.length) arruma(u);
}
const c = d.contato || {};
if (c.horario) { const o = $('#quem .dados'); o.insertBefore(el('li', {}, el('span', { textContent: 'Horário' }), c.horario), o.lastElementChild); $('.rede div').append(el('p', { textContent: c.horario })); $('.pe span').prepend(c.horario, el('br')); }
if (c.aviso) { const f = () => el('p', { className: 'recado', textContent: c.aviso }); $('#inicio').after(f()); $('.lista').before(f()); }
if (d.corretores?.length) {
  const g = el('div', { className: 'gente' });
  for (const p of d.corretores) { const f = p.foto && foto(p.foto), j = el('div'); j.append(f ? el('img', { src: f, alt: p.nome }) : el('i'), el('strong', { textContent: p.nome }), el('span', { textContent: p.creci ? 'CRECI ' + p.creci : '' })); g.append(j); }
  $('#quem .trilha').before(el('article', { className: 'cx k12' }, el('h3', { textContent: 'Quem vai com você na visita' }), g));
}
if (c.aviso || d.corretores?.length) document.head.append(el('style', { textContent: `.recado{background:linear-gradient(100deg,#fff4e2,#ffd29a);color:#00113a;font-size:20px;line-height:1.35;padding:20px var(--lado)}.links .recado{margin:14px 24px 4px;padding:16px 18px;font-size:18px}
.gente{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:28px 22px;margin-top:28px}.gente img,.gente i{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:linear-gradient(#ffe2b4,#ffbd6b);margin-bottom:14px}.gente strong{display:block;font:400 26px/1.05 Italiana,serif}.gente span{color:#b9c7e8;font-size:16px}
@media(max-width:760px){.gente{grid-template-columns:1fr 1fr;gap:24px 16px}}` }));
})();
