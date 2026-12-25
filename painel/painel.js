/* Painel da Aliança. Nesta demonstração tudo fica guardado só neste navegador. */
window.PAINEL_ALIANCA = 1;
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = window.IMOVEIS, B = window.BAIRROS, NUM0 = window.NUM, CONT0 = window.CONTAGEM, por = Object.fromEntries(T.map(x => [x.c, x]));
const el = (t, p = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); e.append(...f.filter(x => x != null && x !== false)); return e; };
const copia = x => JSON.parse(JSON.stringify(x)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const guarda = { le(k) { try { return JSON.parse(localStorage.getItem('alianca-' + k)); } catch { return null; } }, poe(k, v) { try { localStorage.setItem('alianca-' + k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch { return false; } }, tira(k) { try { localStorage.removeItem('alianca-' + k); } catch { } } };
const fotoDe = id => { try { return id && localStorage.getItem('alianca-foto-' + id); } catch { return null; } };
const R = (v, c) => 'R$ ' + (v || 0).toLocaleString('pt-BR', c ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
const pl = (n, a, b) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`, sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const editor = $('#editor'), nota = $('#nota');
const CON = { zapA: ['WhatsApp do aluguel', 'tel'], zapV: ['WhatsApp da venda', 'tel'], fone: ['Telefone fixo', 'tel'], email: ['E-mail', 'email'], rua: ['Endereço da loja', 'text'] };
const TRES3 = new Set(['8736', '8662', '9298']);
const TIPOS = { apartamento: 'Apartamento', casa: 'Casa', cobertura: 'Cobertura', comercial: 'Comercial', terreno: 'Terreno' };
const QUADROS = [
  { s: '#visita', nome: 'Entre antes de marcar a visita', t: ['#visita h2'] },
  { s: '#primeiro .cx[data-tem="im.9298"]', nome: 'Acorde com isto na janela', t: ['#primeiro .cx[data-tem="im.9298"] h3'], c: '9298', foto: 'm/mar.webp' },
  { s: '#primeiro .raro', nome: 'Vista para o mar', diz: d => `O número vem do cadastro: hoje são ${d.num.mar.n}.` },
  { s: '#primeiro .cx[data-tem="m2.menos"]', nome: 'Abaixo do preço do bairro', c: '555', foto: 'm/555.webp', so: x => x.o === 'a' && x.t === 'apartamento' && x.a > 0, soDiz: 'Aqui entra um apartamento para alugar.', diz: d => d.num.m2?.menos > 0 ? `A conta sai do cadastro: ${d.num.m2.menos}% abaixo do valor do meio no bairro.` : 'Este imóvel não está abaixo do preço do bairro, então o quadro não aparece.' },
  { s: '#primeiro .cx[data-tem="mob.n"]', nome: 'Entre só com a mala', t: ['#primeiro .cx[data-tem="mob.n"] h3'], foto: 'm/mala.webp', diz: d => `${pl(d.num.mob.n, 'mobiliado', 'mobiliados')} para alugar no cadastro.` },
  { s: '#primeiro .bolso', nome: 'Quanto cabe no seu mês?', t: ['#primeiro .bolso h3'] },
  { s: '#dono', nome: 'Quanto custa um imóvel vazio?', t: ['#dono h2'] }
];
let base, d, pub, aba = 'im', filtro = 'a', busca = '', aberto = null, novo = false, alvo = '', modo = 'cel';

/* ---------- o que já está no site vira o ponto de partida ---------- */
async function comeca() {
  const h = new DOMParser().parseFromString(await (await fetch('../index.html')).text(), 'text/html'), t = s => $(s, h)?.textContent.trim();
  const zap = $$('footer a[href*="wa.me"]', h), f = $('footer a[href^="tel:"]', h), rua = $('footer .rede p', h).innerHTML.split('<br>')[0].trim(), lim = a => a.textContent.replace(/^[^(]*/, '').trim();
  base = {
    titulo: ['#inicio h1 span:nth-child(1)', '#inicio h1 span:nth-child(2)', '#primeiro>h2', '#quem>h2', ...QUADROS.flatMap(q => q.t || [])].reduce((o, s) => (o[s] = t(s), o), {}),
    contato: { zapA: lim(zap[0]), zapV: lim(zap[1]), fone: f.textContent.trim(), email: t('footer a[href^="mailto:"]'), rua },
    links: $$('.lista a', h).map((a, i) => { const s = $('span', a), c = $('[data-n]', a)?.dataset.n, n = a.cloneNode(true); $('span', n)?.remove(); return { id: i + 1, nome: n.textContent.trim(), url: a.getAttribute('href'), ...(c ? { conta: c } : s ? { nota: s.textContent } : {}) }; })
  };
  const zero = { v: 1, im: {}, novos: [], textos: {}, semQuadro: [], quadros: {}, links: copia(base.links), contato: { ...base.contato, horario: '', aviso: '' }, corretores: [], google: { nota: NUM0.google.nota, n: NUM0.google.n } };
  pub = guarda.le('publicado') || calcula(zero); base.zero = calcula(copia(zero)); d = guarda.le('rascunho') || copia(pub); calcula(d); guarda.poe('rascunho', d);
}

/* ---------- a mesma conta que faz os números do site ---------- */
const valeu = d => T.map(x => d.im[x.c] ? { ...x, ...d.im[x.c] } : x).concat(d.novos), noAr = d => valeu(d).filter(x => !x.fora);
const meio = L => { const s = [...L].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const par = n => { const f = Math.floor(n), r = n - f; return r === .5 ? f + f % 2 : Math.round(n); };
const mes = x => x.m || x.p;
function calcula(d) {
  const L = noAr(d), A = L.filter(x => x.o === 'a' && x.t === 'apartamento'), P = Object.fromEntries(L.map(x => [x.c, x]));
  const um = c => { const x = P[c]; return x && { c: x.c, o: x.o, t: x.t, n: x.n, b: x.b, e: B[x.b][0], bn: B[x.b][1], p: x.p, m: par(mes(x)), a: x.a, q: x.q, v: x.v }; };
  const grupo = k => { const l = A.filter(x => x[k]); return { n: l.length, min: l.length ? Math.min(...l.map(x => x.p)) : 0 }; };
  const mexeu = Object.keys(d.im).length || d.novos.length, h = new Date(), hoje = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  const N = { lido: mexeu ? hoje : NUM0.lido, al: L.filter(x => x.o === 'a').length, ve: L.filter(x => x.o === 'v').length, total: A.length, tot: A.map(x => par(mes(x))).sort((a, b) => a - b), mar: grupo('y'), mob: grupo('h'), im: {} };
  const esc = {}; for (const q of QUADROS) if (q.c) esc[q.c] = d.quadros[q.s]?.c || q.c;
  for (const c of ['8736', '9298', '555', '9374']) { const u = um(esc[c] || c); if (u) N.im[c] = u; }
  const z = P[esc['555']]; if (z && z.o === 'a' && z.a) { const V = A.filter(y => y.b === z.b && y.a).map(y => y.p / y.a), m = meio(V), e = z.p / z.a; N.m2 = { este: par(e), bairro: par(m), q: V.length, menos: par((1 - e / m) * 100) }; }
  N.bairros = {}; const q = {}; for (const x of A) q[x.b] = (q[x.b] || 0) + 1;
  for (const b of Object.keys(q).sort((a, z) => q[z] - q[a] || (a < z ? -1 : 1))) if (q[b] >= 5) { const l = A.filter(x => x.b === b); N.bairros[b] = { e: B[b][0], n: B[b][1], q: l.length, al: par(meio(l.map(x => x.p))), ct: par(meio(l.map(x => mes(x) - x.p))) }; }
  N.google = d.google; d.num = N;
  const n = {}; for (const k of Object.keys(CONT0.n)) { const [o, t, b] = k.split('/'); n[k] = L.filter(x => x.o === o[0] && (t === 'tudo' || x.t === t) && (!b || b === 'todos' || x.b === b)).length; }
  d.cont = { lido: N.lido, n };
  for (const q of QUADROS) if (q.c && d.quadros[q.s]) { const e = d.quadros[q.s]; if (e.c) { const u = um(e.c); e.x = u ? { ...u, nova: e.c !== q.c } : null; if (!u) delete N.im[q.c]; } }
  d.pares = pares(d.contato); return d;
}
const digitos = s => s.replace(/\D/g, ''), curto = s => s.replace(/^\(\d+\)\s*/, '');
function pares(c) {
  if (!base) return []; const o = base.contato, p = [];
  for (const k of ['zapA', 'zapV', 'fone']) if (c[k] && c[k] !== o[k]) p.push([(k === 'fone' ? 'tel:+' : 'wa.me/') + '55' + digitos(o[k]), (k === 'fone' ? 'tel:+' : 'wa.me/') + '55' + digitos(c[k])], [o[k], c[k]], [curto(o[k]), curto(c[k])]);
  if (c.email && c.email !== o.email) p.push([o.email, c.email]);
  if (c.rua && c.rua !== o.rua) p.push([o.rua, c.rua], [encodeURIComponent(o.rua), encodeURIComponent(c.rua)]);
  return p;
}

/* ---------- guardar, avisar o que mudou, publicar ---------- */
let espera = 0;
function mudou(para) {
  calcula(d); if (para !== undefined) alvo = para;
  if (!guarda.poe('rascunho', d)) return avisa('Este navegador ficou sem espaço para guardar. Tire uma foto que não usa mais.', true);
  estado(); clearTimeout(espera); espera = setTimeout(mostra, 320);
}
const avisa = (t, ruim) => { nota.textContent = t; nota.classList.toggle('ruim', !!ruim); };
function erros() {
  const c = d.contato, e = [];
  for (const k of ['zapA', 'zapV']) if (!/^\d{10,11}$/.test(digitos(c[k]))) e.push(k);
  if (!/^\d{10,11}$/.test(digitos(c.fone))) e.push('fone');
  if (!/^\S+@\S+\.\S{2,}$/.test(c.email)) e.push('email'); if (!c.rua.trim()) e.push('rua'); return e;
}
function estado() {
  const lim = x => { const { num, cont, pares, ...r } = x; return r; }, muda = !igual(lim(d), lim(pub)), e = erros();
  $('#publicar').disabled = !muda || e.length > 0; $('#descarta').hidden = !muda; $('#descarta').textContent = 'Descartar'; $('#descarta').dataset.certo = '';
  if (e.length) return avisa(`Confira em Contato: ${CON[e[0]][0]}.`, true);
  if (!muda) return avisa(guarda.le('publicado') ? 'Tudo publicado, só neste aparelho.' : 'Nada mudou ainda.');
  const a = pub.num, z = d.num, f = [];
  if (a.al !== z.al) f.push(`${z.al} para alugar, eram ${a.al}`); if (a.ve !== z.ve) f.push(`${z.ve} à venda, eram ${a.ve}`);
  if (a.mar.n !== z.mar.n) f.push(`${z.mar.n} com vista para o mar, eram ${a.mar.n}`); if (a.mob.n !== z.mob.n) f.push(`${z.mob.n} mobiliados, eram ${a.mob.n}`);
  avisa(f.length ? `O site vai mostrar ${f.slice(0, 2).join('. ')}.` : 'Mudança guardada. Falta publicar.');
}
function limpaFotos() { const usa = JSON.stringify([d, pub, guarda.le('antes')]); try { Object.keys(localStorage).filter(k => k.startsWith('alianca-foto-')).forEach(k => { if (!usa.includes(k.slice(13))) localStorage.removeItem(k); }); } catch { } }
$('#publicar').onclick = () => {
  const v = guarda.le('antes') || []; v.unshift({ q: Date.now(), d: pub }); guarda.poe('antes', v.length > 5 ? [...v.slice(0, 4), v.at(-1)] : v);
  pub = copia(d); if (!guarda.poe('publicado', pub)) return avisa('Este navegador ficou sem espaço para guardar.', true);
  limpaFotos(); estado(); avisa('Publicado na demonstração, só neste aparelho.'); if (aba === 'con') desenha();
};
$('#descarta').onclick = e => { const b = e.currentTarget; if (!b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Descartar mesmo?'; setTimeout(() => { if (b.dataset.certo) { b.dataset.certo = ''; b.textContent = 'Descartar'; } }, 4000); return; } d = copia(pub); aberto = null; novo = false; limpaFotos(); mudou(); desenha(); };

/* ---------- a prévia ao lado: a tela nova entra por cima da antiga, no mesmo ponto ---------- */
const tela = $('#tela'); let atual = null;
const larga = () => matchMedia('(min-width:900px)').matches;
function mede(f) {
  const W = tela.clientWidth, H = tela.clientHeight; if (!W || !larga()) { f.style.cssText = ''; return; }
  const w = modo === 'cel' ? 390 : 1440, h = modo === 'cel' ? 844 : 900, e = Math.min(1, W / w, H / h); const alto = modo === 'cel' ? h : Math.min(1100, H / e);
  f.style.cssText = `width:${w}px;height:${alto}px;transform:translate(${(W - w * e) / 2}px,${modo === 'cel' ? 0 : Math.max(0, (H - alto * e) / 2)}px) scale(${e})`;
}
const destino = () => {
  if (aba === 'im') { const x = aberto && valeu(d).find(i => i.c === aberto), o = x ? x.o : filtro === 'v' ? 'v' : 'a'; return x && !x.fora ? [`imoveis/?op=${o === 'a' ? 'aluguel' : 'venda'}&tipo=${x.t}&bairro=${x.b}`, '#' + x.c] : [`imoveis/?op=${o === 'a' ? 'aluguel' : 'venda'}&tipo=tudo`, '']; }
  if (aba === 'li') return ['', '#links']; return ['', '#inicio'];
};
function mostra() {
  if (!larga() && $('#mesa').dataset.aba !== 'ver') return;
  const [u, h] = destino(), chave = u + h + alvo, velho = atual, aceso = $('iframe.on', tela), y = velho && velho.chave === chave && (aceso || velho.f).contentWindow?.scrollY || 0;
  $$('iframe:not(.on)', tela).forEach(f => f.remove());
  const f = el('iframe', { title: 'Prévia do site' }); mede(f); atual = { f, chave };
  const olha = () => { if (!f.isConnected) return; const w = f.contentWindow; if (!w || w.location.href === 'about:blank' || w.document.readyState === 'loading') return setTimeout(olha, 60); const pronta = () => {
    if (atual?.f !== f) return; const m = alvo && w.document.querySelector(alvo);
    if (velho?.chave === chave) w.scrollTo({ top: y, behavior: 'instant' }); else if (m) w.scrollTo({ top: m.getBoundingClientRect().top + w.scrollY - 70, behavior: 'instant' });
    f.classList.add('on'); setTimeout(() => { while (f.previousElementSibling) f.previousElementSibling.remove(); }, 420);
  }; setTimeout(pronta, 380); };
  f.src = '../' + u + (u.includes('?') ? '&' : '?') + 'p=' + Date.now() + h; tela.append(f); olha();
}
$$('.modo button').forEach(b => b.onclick = () => { modo = b.dataset.m; $$('.modo button').forEach(x => x.setAttribute('aria-pressed', x === b)); atual = null; mostra(); });
new ResizeObserver(() => { if (atual) mede(atual.f); }).observe(tela);
$('#ver').onclick = () => { const m = $('#mesa'), v = m.dataset.aba !== 'ver'; m.dataset.aba = v ? 'ver' : 'editar'; $('#ver').textContent = v ? 'Voltar a editar' : 'Ver o site'; if (v) { atual = null; tela.textContent = ''; mostra(); } };

/* ---------- peças de formulário ---------- */
function campo(rot, v, muda, o = {}) {
  const e = el('em'), i = o.linhas ? el('textarea', { rows: o.linhas }) : el('input', { type: o.tipo || 'text' }); i.value = v ?? ''; if (o.max) i.maxLength = o.max; if (o.modo) i.inputMode = o.modo; if (o.dica) i.placeholder = o.dica; i.autocomplete = 'off';
  const l = el('label', { className: 'c' }, rot, i, e), olha = () => { const r = muda(i.value, i) || ''; e.textContent = r; l.classList.toggle('ruim', !!r); };
  i.oninput = olha; if (o.sai) i.onblur = () => { i.value = o.sai(i.value); }; return l;
}
const lerR = s => { const t = s.replace(/[^\d,]/g, '').replace(',', '.'); return t ? Math.round(parseFloat(t) * 100) / 100 : 0; };
const reais = (rot, v, muda) => campo(rot, v ? v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0 }) : '', s => muda(lerR(s)), { modo: 'decimal', dica: '0', sai: s => { const n = lerR(s); return n ? n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0 }) : ''; } });
const liga = (t, v, muda) => { const b = el('button', { type: 'button', className: 'liga', role: 'switch' }, el('i'), el('span', { textContent: t })); b.setAttribute('aria-checked', !!v); b.onclick = () => { const n = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', n); muda(n); }; return b; };
function foto(rot, src, poe, tira, lado = 1400, alta, refaz = () => desenha(true)) {
  const im = src ? el('img', { src, alt: '' }) : el('i'), av = el('span'), a = el('input', { type: 'file', accept: 'image/*', hidden: true }), b = el('button', { type: 'button', className: 'fio', textContent: src ? 'Trocar a foto' : 'Escolher a foto' });
  b.onclick = () => a.click();
  a.onchange = async () => {
    const f = a.files[0]; if (!f) return; let i; try { i = await createImageBitmap(f); } catch { av.textContent = 'Esta foto não abriu. Use JPG ou PNG.'; return; }
    const min = Math.min(i.width, i.height); if (min < 600) { av.textContent = `Foto pequena, ${i.width} por ${i.height}. Ela ficaria sem nitidez no site. Use uma com pelo menos 600 de cada lado.`; return; }
    const e = Math.min(1, lado / Math.max(i.width, i.height)), c = el('canvas', { width: Math.round(i.width * e), height: Math.round(i.height * e) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); if (!guarda.poe('foto-' + id, c.toDataURL('image/jpeg', .84))) { av.textContent = 'Sem espaço neste navegador para mais fotos.'; return; }
    poe(id, c.width / c.height); refaz();
  };
  return el('div', { className: 'fotol' + (alta ? ' alta' : '') }, im, el('div', {}, rot && el('span', { textContent: rot }), el('div', { className: 'sub' }, b, tira && el('button', { type: 'button', className: 'fio', textContent: 'Voltar à de antes', onclick: () => { tira(); desenha(true); } })), av, a));
}

/* ---------- Imóveis ---------- */
const capaDe = x => fotoDe(x.foto) || (por[x.c] ? `../imoveis/capas/${x.c}.webp` : '');
const mexe = (c, m) => { const n = d.novos.find(x => x.c === c); if (n) return Object.assign(n, m); const x = por[c], e = { ...(d.im[c] || {}), ...m }; for (const k of Object.keys(m)) if (k !== 'm' && k !== 'venda' && (e[k] ?? 0) === (x[k] ?? 0)) delete e[k]; if ('p' in e || 'k' in e || 'i' in e) { const z = { ...x, ...e }; e.p = z.p; e.venda = x.o === 'v'; e.m = x.o === 'a' ? Math.round((z.p + z.k + z.i) * 100) / 100 : 0; } else { delete e.m; delete e.venda; } Object.keys(e).length ? d.im[c] = e : delete d.im[c]; };
const saiu = x => x.o === 'a' ? 'Alugado' : 'Vendido';
const janela = (x, depois) => { const b = el('button', { type: 'button', className: 'jan', role: 'switch' }, el('i'), el('span')), diz = f => { b.setAttribute('aria-checked', !f); b.lastChild.textContent = f || 'No site'; b.setAttribute('aria-label', `Código ${x.c}, ${f ? f + ', fora do site' : 'no site'}`); }; diz(x.fora); b.onclick = () => { const f = b.getAttribute('aria-checked') === 'true' ? saiu(x) : ''; mexe(x.c, { fora: f }); diz(f); depois(f); }; return b; };
function linha(x) {
  const li = el('div', { className: 'lin' + (x.fora ? ' fora' : '') }), q = [x.a && Math.round(x.a).toLocaleString('pt-BR') + ' m²', x.q && pl(x.q, 'quarto', 'quartos')].filter(Boolean).join(', ');
  const b = el('button', { type: 'button', className: 'abre' }, el('img', { src: capaDe(x), alt: '', loading: 'lazy' }), el('span', { className: 'tx' }, el('strong', { textContent: B[x.b][1] }), el('span', { textContent: `${x.n} ${x.c}` }), el('span', { textContent: q }), el('span', { className: 'v', textContent: x.o === 'a' ? R(mes(x)) + ' no mês' : R(x.p) })));
  b.onclick = () => { aberto = x.c; alvo = ''; desenha(); mostra(); };
  li.append(b, janela(x, f => { li.classList.toggle('fora', !!f); conta(); mudou(''); })); return li;
}
const F = { a: x => !x.fora && x.o === 'a', v: x => !x.fora && x.o === 'v', f: x => !!x.fora };
let conta = () => { };
function telaIm() {
  const cx = el('div'), ip = el('input', { type: 'search', placeholder: 'Código, bairro ou tipo', value: busca, autocomplete: 'off' }); ip.setAttribute('aria-label', 'Buscar imóvel');
  const fs = el('div', { className: 'filtro', role: 'group' }), bt = {}; for (const [k, n] of [['a', 'Alugar'], ['v', 'Vender'], ['f', 'Fora do site']]) { bt[k] = el('button', { type: 'button' }, n + ' ', el('b')); bt[k].onclick = () => { filtro = k; lista(); if (k !== 'f') mostra(); }; fs.append(bt[k]); }
  conta = () => { const L = valeu(d); for (const k in bt) { $('b', bt[k]).textContent = L.filter(F[k]).length; bt[k].setAttribute('aria-pressed', k === filtro); } };
  let L = [], n = 0; const vigia = new IntersectionObserver(e => { if (e[0].isIntersecting) mais(); }, { root: editor, rootMargin: '600px' }), pe = el('div', { style: 'height:1px' });
  const mais = () => { const p = L.slice(n, n + 24); n += p.length; pe.before(...p.map(linha)); if (n >= L.length) vigia.unobserve(pe); };
  const lista = () => { conta(); const q = sem(busca).split(/\s+/).filter(Boolean); L = valeu(d).filter(x => F[filtro](x) && q.every(p => /^\d+$/.test(p) ? x.c.startsWith(p) : sem(`${x.n} ${x.t} ${B[x.b][1]}`).includes(p))).sort((a, b) => (d.novos.includes(b) - d.novos.includes(a)) || (TRES3.has(b.c) - TRES3.has(a.c)) || ((b.t === 'apartamento') - (a.t === 'apartamento')) || b.p - a.p); n = 0; cx.textContent = ''; cx.append(pe); if (L.length) { mais(); vigia.observe(pe); } else pe.before(el('p', { className: 'vazio', textContent: busca ? 'Nenhum imóvel com essa busca aqui.' : 'Nenhuma janela apagada. Toque na janela de um imóvel alugado ou vendido e ele vem para cá.' })); };
  ip.oninput = () => { busca = ip.value; lista(); };
  editor.append(el('h2', { textContent: 'Imóveis' }), el('p', { className: 'lida', textContent: 'Janela acesa está no site. Alugou ou vendeu, toque e ela apaga.' }), el('div', { className: 'sub' }, el('button', { type: 'button', className: 'fio', textContent: 'Colocar um imóvel novo', onclick: () => { novo = true; desenha(); } })), el('div', { className: 'busca' }, ip, fs), cx); lista();
}
function telaFicha() {
  const x = valeu(d).find(i => i.c === aberto); if (!x) { aberto = null; return telaIm(); }
  const ehNovo = d.novos.some(i => i.c === x.c), v = { p: x.p, k: x.k || 0, i: x.i || 0 }, tot = el('b'), soma = el('div', { className: 'soma' }, 'Total do mês no site', tot);
  const conta = () => { tot.textContent = R(v.p + v.k + v.i); }, muda = k => n => { if (k === 'p' && !n) return 'O valor não pode ficar em branco.'; v[k] = n; mexe(x.c, { [k]: n }); if (ehNovo) mexe(x.c, { m: x.o === 'a' ? v.p + v.k + v.i : 0 }); conta(); mudou(''); }; conta();
  const im = el('img', { className: 'capa', src: capaDe(x), alt: '' });
  editor.append(el('button', { type: 'button', className: 'fio volta', textContent: 'Todos os imóveis', onclick: () => { aberto = null; desenha(); mostra(); } }), el('h2', { textContent: B[x.b][1] }), el('p', { className: 'lida', textContent: `${x.n} ${x.o === 'a' ? 'para alugar' : 'à venda'}, código ${x.c}` }), im,
    el('div', { className: 'luzes' }, liga(x.fora ? `${x.fora}, fora do site` : 'No site', !x.fora, on => { mexe(x.c, { fora: on ? '' : saiu(x) }); desenha(true); mudou(''); })),
    el('div', { className: 'campos' }, reais(x.o === 'a' ? 'Aluguel' : 'Valor de venda', x.p, muda('p')), el('div', { className: 'dois' }, reais('Condomínio', x.k, muda('k')), reais('Parcela do IPTU', x.i, muda('i'))), x.o === 'a' && soma),
    el('div', { className: 'luzes' }, liga('Tem vista para o mar', x.y, on => { mexe(x.c, { y: on ? 1 : 0 }); mudou(''); }), liga('Está mobiliado', x.h, on => { mexe(x.c, { h: on ? 1 : 0 }); mudou(''); })),
    el('h3', { textContent: 'Foto da janela' }), foto('A que aparece na lista e na abertura do imóvel.', capaDe(x), (id, r) => { mexe(x.c, { foto: id, r }); mudou(''); }, !ehNovo && x.foto && (() => { const e = d.im[x.c]; delete e.foto; delete e.r; if (!Object.keys(e).length) delete d.im[x.c]; mudou(''); })),
    ehNovo && el('div', { className: 'sub par' }, el('button', { type: 'button', className: 'fio', textContent: 'Tirar este imóvel', onclick: () => { d.novos = d.novos.filter(i => i.c !== x.c); aberto = null; mudou(''); desenha(); } })));
}
function telaNovo() {
  const n = { c: '', o: 'a', t: 'apartamento', b: 'praia-da-costa', p: 0, a: 0, q: 0, v: 0, s: 0, w: 0, k: 0, i: 0, r: 1.4, d: '' }, av = el('p', { className: 'lida' });
  const esc = (rot, ops, k) => { const s = el('select', {}, ...ops.map(([v, t]) => el('option', { value: v, textContent: t }))); s.value = n[k]; s.onchange = () => { n[k] = s.value; }; return el('label', { className: 'c' }, rot, s); };
  const inteiro = (rot, k) => campo(rot, '', s => { n[k] = parseFloat(s.replace(',', '.')) || 0; }, { modo: 'decimal', dica: '0' }), cx = el('div', { oninput: () => { av.textContent = ''; } }), f = () => { cx.textContent = ''; cx.append(foto('Foto da janela', fotoDe(n.foto), (id, r) => { n.foto = id; n.r = r; }, null, 1400, false, f)); };
  f();
  editor.append(el('button', { type: 'button', className: 'fio volta', textContent: 'Todos os imóveis', onclick: () => { novo = false; desenha(); } }), el('h2', { textContent: 'Imóvel novo' }), el('div', { className: 'campos' },
    cx, el('div', { className: 'dois' }, esc('Alugar ou vender', [['a', 'Alugar'], ['v', 'Vender']], 'o'), esc('Tipo', Object.entries(TIPOS), 't')), esc('Bairro', Object.entries(B).map(([k, v]) => [k, v[1]]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR')), 'b'),
    campo('Código', '', s => { n.c = digitos(s); if (n.c && valeu(d).some(x => x.c === n.c)) return 'Este código já existe.'; }, { modo: 'numeric', max: 5 }),
    reais('Aluguel ou valor de venda', 0, v => { n.p = v; }), el('div', { className: 'dois' }, reais('Condomínio', 0, v => { n.k = v; }), reais('Parcela do IPTU', 0, v => { n.i = v; }), inteiro('Área em m²', 'a'), inteiro('Quartos', 'q'), inteiro('Banheiros', 'w'), inteiro('Vagas', 'v')),
    campo('Texto do anúncio', '', s => { n.d = s.trim(); }, { linhas: 4 })), av,
    el('button', { type: 'button', className: 'ir', textContent: 'Acender esta janela', onclick: () => {
      const falta = [!n.foto && 'a foto', !n.c && 'o código', !n.p && 'o valor', !n.a && 'a área'].filter(Boolean); if (falta.length) { av.textContent = `Falta ${falta.join(', ')}.`; return; } if (valeu(d).some(x => x.c === n.c)) { av.textContent = 'Este código já existe.'; return; }
      n.n = TIPOS[n.t]; n.m = n.o === 'a' ? n.p + n.k + n.i : 0; d.novos.push(n); novo = false; filtro = n.o; aberto = n.c; mudou(''); desenha(); } }));
}

/* ---------- Página inicial ---------- */
function telaPag() {
  const texto = (rot, s, max = 40, a = s) => campo(rot, d.textos[s] ?? base.titulo[s], v => { v = v.trim(); if (!v) return 'Este título não pode ficar em branco.'; if (v === base.titulo[s]) delete d.textos[s]; else d.textos[s] = v; mudou(a); }, { max });
  editor.append(el('h2', { textContent: 'Página inicial' }), el('p', { className: 'lida', textContent: 'Os números não se escrevem à mão. Eles saem dos imóveis acesos.' }),
    el('h3', { textContent: 'Abertura' }), el('div', { className: 'campos' }, texto('Título, primeira linha', '#inicio h1 span:nth-child(1)', 14, ''), texto('Título, segunda linha', '#inicio h1 span:nth-child(2)', 18, '')));
  for (const q of QUADROS) {
    const e = () => d.quadros[q.s] ||= {}, limpa = () => { if (d.quadros[q.s] && !d.quadros[q.s].c && !d.quadros[q.s].foto) delete d.quadros[q.s]; }, a = q.s, diz = el('p', { className: 'lida' }), dizer = () => { diz.textContent = q.diz ? q.diz(d) : ''; diz.hidden = !q.diz; }; dizer();
    const c = el('div', { className: 'campos', hidden: d.semQuadro.includes(q.s) }, ...(q.t || []).map(s => texto('Título', s, 34, a)),
      q.c && campo('Código do imóvel', d.quadros[q.s]?.c || q.c, v => { const z = digitos(v), x = noAr(d).find(i => i.c === z); if (!x) return 'Não há imóvel aceso com este código.'; if (q.so && !q.so(x)) return q.soDiz; if (z === q.c) { delete e().c; delete e().x; limpa(); } else e().c = z; mudou(a); dizer(); }, { modo: 'numeric', max: 5 }),
      diz, q.foto && foto('', fotoDe(d.quadros[q.s]?.foto) || (d.quadros[q.s]?.c ? capaDe(valeu(d).find(i => i.c === d.quadros[q.s].c) || {}) : '../' + q.foto), id => { e().foto = id; mudou(a); }, d.quadros[q.s]?.foto && (() => { delete e().foto; limpa(); mudou(a); }), 1600));
    editor.append(el('div', { className: 'par' }, el('h3', { textContent: q.nome }), el('div', { className: 'luzes' }, liga('Aparece na página', !d.semQuadro.includes(q.s), on => { d.semQuadro = on ? d.semQuadro.filter(s => s !== q.s) : [...d.semQuadro, q.s]; c.hidden = !on; mudou(on ? a : '#primeiro'); })), c));
  }
  editor.append(el('div', { className: 'par' }, el('h3', { textContent: 'Google' }), el('p', { className: 'lida', textContent: 'Copie a nota e a quantidade que aparecem no Google hoje.' }), el('div', { className: 'campos dois' },
    campo('Nota', d.google.nota.toLocaleString('pt-BR'), v => { const n = parseFloat(v.replace(',', '.')); if (!(n >= 1 && n <= 5)) return 'De 1 a 5.'; d.google.nota = n; mudou('#quem'); }, { modo: 'decimal', max: 3 }), campo('Avaliações', d.google.n, v => { const n = +digitos(v); if (!n) return 'Escreva a quantidade.'; d.google.n = n; mudou('#quem'); }, { modo: 'numeric', max: 6 }))));
  const g = el('div', { className: 'par' }, el('h3', { textContent: 'Corretores' }), el('p', { className: 'lida', textContent: 'Com a foto e o CRECI de cada um. Sem nenhum aqui, o quadro não aparece no site.' }));
  d.corretores.forEach((p, i) => g.append(el('div', { className: 'campos' }, foto('', fotoDe(p.foto), id => { p.foto = id; mudou('#quem .gente'); }, null, 900, true), campo('Nome', p.nome, v => { p.nome = v.trim(); mudou('#quem .gente'); }, { max: 40 }), campo('CRECI', p.creci, v => { p.creci = v.trim(); mudou('#quem .gente'); }, { max: 12 }), el('div', { className: 'sub' }, el('button', { type: 'button', className: 'fio', textContent: 'Tirar da página', onclick: () => { d.corretores.splice(i, 1); mudou('#quem'); desenha(true); } })))));
  g.append(el('div', { className: 'sub' }, el('button', { type: 'button', className: 'fio', textContent: 'Colocar um corretor', onclick: () => { d.corretores.push({ nome: 'Nome do corretor', creci: '' }); mudou('#quem .gente'); desenha(true); } }))); editor.append(g);
}

/* ---------- Links ---------- */
let linkAberto = 0;
function telaLi() {
  const L = d.links, cx = el('div');
  L.forEach((l, i) => {
    const mexer = n => { const x = L.splice(i, 1)[0]; L.splice(i + n, 0, x); mudou(''); desenha(true); $$('.item', editor)[i + n]?.querySelector(n < 0 ? '.seta' : '.seta.d')?.focus(); };
    const de = () => l.nota || (l.conta ? `${d.cont.n[l.conta] ?? 0} imóveis, pelo cadastro` : /wa\.me/.test(l.url) ? 'Número em Contato' : /^https:/.test(l.url) ? l.url.replace(/^https:\/\/(www\.)?/, '').split('/')[0] : l.url ? 'Neste site' : 'Falta o endereço');
    const nm = el('strong', { textContent: l.nome }), pq = el('span', { textContent: de() }), nome = el('button', { type: 'button', className: 'nome', onclick: () => { linkAberto = linkAberto === l.id ? 0 : l.id; desenha(true); } }, nm, pq); nome.setAttribute('aria-expanded', linkAberto === l.id);
    const item = el('div', { className: 'item' + (l.fora ? ' fora' : '') }), lg = liga('', !l.fora, on => { if (on) delete l.fora; else l.fora = 1; item.classList.toggle('fora', !on); mudou(''); }); lg.setAttribute('aria-label', `${l.nome} aparece na página`);
    item.append(el('div', {}, lg, nome, el('button', { type: 'button', className: 'seta', disabled: !i, onclick: () => mexer(-1), 'aria-label': `Subir ${l.nome}` }), el('button', { type: 'button', className: 'seta d', disabled: i === L.length - 1, onclick: () => mexer(1), 'aria-label': `Descer ${l.nome}` })),
      ...(linkAberto === l.id ? [el('div', { className: 'campos' }, ...[
        campo('Nome', l.nome, v => { v = v.trim(); if (!v) return 'O nome não pode ficar em branco.'; l.nome = v; nm.textContent = v; mudou(''); }, { max: 28 }),
        !l.conta && campo('Escrito pequeno ao lado', l.nota, v => { if (v.trim()) l.nota = v.trim(); else delete l.nota; pq.textContent = de(); mudou(''); }, { max: 24 }),
        /^https:|^$/.test(l.url) && !/wa\.me/.test(l.url) && campo('Endereço do link', l.url, v => { v = v.trim(); if (!/^https:\/\/[^\s.]+\.\S{2,}$/.test(v)) return 'Comece com https://'; l.url = v; pq.textContent = de(); mudou(''); }, { modo: 'url' }),
        /wa\.me/.test(l.url) && el('p', { className: 'lida', textContent: 'O número muda em Contato.' }), l.meu && el('div', { className: 'sub' }, el('button', { type: 'button', className: 'fio', textContent: 'Tirar este link', onclick: () => { L.splice(i, 1); mudou(''); desenha(true); } }))].filter(Boolean))] : []));
    cx.append(item);
  });
  editor.append(el('h2', { textContent: 'Links' }), el('p', { className: 'lida', textContent: 'A página que vai na bio do Instagram.' }), el('div', { style: 'height:14px' }), cx, el('div', { className: 'sub' }, el('button', { type: 'button', className: 'fio', textContent: 'Colocar um link', onclick: () => { const id = Date.now(); L.push({ id, nome: 'Novo link', url: '', meu: 1 }); linkAberto = id; mudou(''); desenha(true); } })));
}

/* ---------- Contato ---------- */
const foneBr = s => { const n = digitos(s); return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}` : s; };
function telaCon() {
  const c = d.contato, cx = el('div', { className: 'campos' });
  for (const [k, [rot, tipo]] of Object.entries(CON)) cx.append(campo(rot, c[k], v => { const f = tipo === 'tel'; c[k] = f ? foneBr(v) : v.trim(); mudou('#onde'); return erros().includes(k) ? (f ? 'Escreva com o DDD.' : k === 'email' ? 'Confira o e-mail.' : 'Escreva o endereço.') : ''; }, { tipo, modo: tipo, ...(tipo === 'tel' ? { sai: foneBr } : {}) }));
  cx.append(campo('Horário de atendimento', c.horario, v => { c.horario = v.trim(); mudou('#onde'); }, { max: 60, dica: 'Segunda a sexta, das 9h às 18h' }));
  editor.append(el('h2', { textContent: 'Contato' }), el('p', { className: 'lida', textContent: 'Troque uma vez e muda em todas as páginas.' }), cx,
    el('div', { className: 'par' }, el('h3', { textContent: 'Recado no topo' }), el('p', { className: 'lida', textContent: 'Para recesso, feriado ou plantão. Vazio, não aparece.' }), el('div', { className: 'campos' }, campo('Recado', c.aviso, v => { c.aviso = v.trim(); mudou('.recado'); }, { linhas: 2, max: 120, dica: 'Em recesso até 4 de janeiro.' }))));
  const v = guarda.le('antes') || [];
  if (v.length) editor.append(el('div', { className: 'par' }, el('h3', { textContent: 'Versões de antes' }), ...v.map((x, i) => el('div', { className: 'antes' }, el('span', { textContent: i === v.length - 1 ? 'O site original' : new Date(x.q).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }), el('button', { type: 'button', className: 'fio', textContent: 'Trazer de volta', onclick: () => { d = copia(x.d); mudou(''); desenha(); avisa('Versão de antes trazida. Falta publicar.'); } })))));
}

/* ---------- as partes ---------- */
const ABAS = { im: ['Imóveis', () => novo ? telaNovo() : aberto ? telaFicha() : telaIm()], pa: ['Página', telaPag], li: ['Links', telaLi], con: ['Contato', telaCon] };
function desenha(fica) { const y = editor.scrollTop; editor.textContent = ''; ABAS[aba][1](); editor.scrollTop = fica ? y : 0; $$('#abas button').forEach(b => b.dataset.a === aba ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); }
for (const [k, [n]] of Object.entries(ABAS)) { const b = el('button', { type: 'button', textContent: n }); b.dataset.a = k; b.onclick = () => { aba = k; aberto = null; novo = false; alvo = k === 'con' ? '#onde' : ''; const m = $('#mesa'); if (m.dataset.aba === 'ver') { m.dataset.aba = 'editar'; $('#ver').textContent = 'Ver o site'; } desenha(); mostra(); }; $('#abas').append(b); }
$('#sair').onclick = () => { $('#mesa').hidden = true; $('#entrar').hidden = false; try { sessionStorage.removeItem('alianca-dentro'); } catch { } };
const entra = async () => { if (!base) await comeca(); $('#entrar').hidden = true; $('#mesa').hidden = false; try { sessionStorage.setItem('alianca-dentro', 1); } catch { } desenha(); estado(); mostra(); };
$('#abrir').onclick = entra; let ja = false; try { ja = sessionStorage.getItem('alianca-dentro'); } catch { } if (ja) entra();
window.PAINEL_CONFERE = () => { const d = base.zero; return { num: igual(d.num, NUM0), cont: igual(d.cont.n, CONT0.n), a: d.num, b: NUM0 }; };
})();
