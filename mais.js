(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement;
const D = window.NUM, cal = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = n => Math.round(n).toLocaleString('pt-BR'), R$ = n => 'R$ ' + num(n), dia = D.lido.split('-').reverse().join('/');
H.classList.add('js');

/* todo número sai do cadastro (js/numeros.js); quando dá zero, o quadro sai da página */
const valor = c => c.split('.').reduce((o, k) => o?.[k], D), vazio = v => !v || (typeof v === 'object' ? !Object.keys(v).length : v <= 0);
$$('[data-tem]').forEach(e => { if (vazio(valor(e.dataset.tem))) e.remove(); });
const I = D.im, pl = (n, a, b) => `${n} ${n > 1 ? b : a}`, m2 = x => num(x.a) + ' m²', qv = x => pl(x.q, 'quarto', 'quartos'), vg = x => pl(x.v, 'vaga', 'vagas');
const V = {
  sala: () => `${I[8736].bn}, ${m2(I[8736])}, ${qv(I[8736])}`, salames: () => `${R$(I[8736].m)} por mês, tudo somado`,
  mar: () => `${I[9298].bn}, ${m2(I[9298])}, ${qv(I[9298])}, ${vg(I[9298])}.\n${R$(I[9298].p)}`,
  marn: () => D.mar.n, martx: () => `São ${D.total} apartamentos para alugar neste site. Os ${D.mar.n} acesos são os que veem o mar, a partir de ${R$(D.mar.min)}.`, marver: () => D.mar.n > 1 ? `Ver os ${D.mar.n}` : 'Ver o apartamento',
  menos: () => D.m2.menos + '%', m2tx: () => `${m2(I[555])}, ${qv(I[555])} e ${vg(I[555])} ${I[555].e} ${I[555].bn} por ${R$(I[555].p)}.`, m2nome: () => I[555].bn, m2este: () => R$(D.m2.este) + ' por m²', m2bairro: () => R$(D.m2.bairro) + ' por m²',
  m2nota: () => `A conta: aluguel dividido pela área. ${R$(D.m2.bairro)} é o valor do meio entre os ${D.m2.q} apartamentos para alugar no bairro, neste site, em ${dia}.`,
  mobtx: () => `${D.mob.n} apartamentos já mobiliados, a partir de ${R$(D.mob.min)}.` + (I[9374] ? `\nNa foto: ${I[9374].bn}, ${m2(I[9374])}, ${R$(I[9374].p)}.` : ''), mobver: () => D.mob.n > 1 ? `Ver os ${D.mob.n}` : 'Ver o apartamento',
  nota: () => D.google.nota.toLocaleString('pt-BR'), aval: () => num(D.google.n), casa: () => `${num(D.al + D.ve)} neste site, ${num(D.al)} para alugar e ${num(D.ve)} à venda`
};
$$('[data-num]').forEach(e => { e.textContent = ''; String(V[e.dataset.num]()).split('\n').forEach((l, i) => { if (i) e.append(document.createElement('br')); e.append(l); }); });
const bar = $('.barras .este span'); if (bar) bar.style.setProperty('--w', D.m2.este / D.m2.bairro * 100 + '%');
const es = $('.estrelas'); if (es) es.innerHTML = [0, 1, 2, 3, 4].map(i => `<i style="--c:${Math.max(0, Math.min(1, D.google.nota - i)) * 100}%"></i>`).join('');

/* os quadros acendem quando chegam na tela */
const ob = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.remove('apagada'); ob.unobserve(x.target); } }), { threshold: .16 });
$$('.cx').forEach(c => { if (c.getBoundingClientRect().top > innerHeight) { c.classList.add('apagada'); ob.observe(c); } });

/* uma janela por apartamento; acesas, as que veem o mar, espalhadas pelo prédio */
const jm = $('.jans'); if (jm) { const passo = D.total / D.mar.n, ac = new Set(Array.from({ length: D.mar.n }, (_, i) => Math.floor(i * passo + (.18 + .64 * ((i * .618) % 1)) * passo))); jm.innerHTML = Array.from({ length: D.total }, (_, i) => `<i${ac.has(i) ? ' class="sim"' : ''}></i>`).join(''); }

/* quanto cabe no mês */
const B = $('.bolso'); if (B) {
  const sl = $('input', B), pr = $('.predio', B), a = $('.ir', B), base = a.getAttribute('href');
  sl.min = Math.floor(D.tot[0] / 100) * 100; sl.max = Math.min(8000, Math.ceil(D.tot.at(-1) / 500) * 500); sl.value = Math.min(3500, +sl.max);
  pr.innerHTML = D.tot.map(() => '<i></i>').join('');
  const ordem = D.tot.map((_, i) => i).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7)), js = $$('i', pr);
  const bolso = () => { const v = +sl.value, fim = v >= +sl.max, n = fim ? D.total : D.tot.filter(t => t <= v).length; $('.val', B).textContent = R$(v) + (fim ? ' ou mais' : ''); $('.val', B).classList.toggle('longo', fim); $('.res', B).textContent = n ? `${n} ${n > 1 ? 'apartamentos cabem' : 'apartamento cabe'} nesse valor, somando condomínio e parcela do IPTU.` : 'Nenhum apartamento nesse valor hoje.'; a.textContent = n > 1 ? `Ver os ${n}` : n ? 'Ver o apartamento' : 'Ver todos'; a.href = base + (n && !fim ? '&mes=' + v : ''); ordem.forEach((j, i) => js[j].classList.toggle('sim', i < n)); sl.style.setProperty('--p', (v - sl.min) / (sl.max - sl.min) * 100 + '%'); sl.setAttribute('aria-valuetext', R$(v) + ' por mês'); };
  sl.oninput = bolso; bolso();
}

/* quanto custa o imóvel vazio */
const S = $('.dono select'); if (S) {
  S.innerHTML = Object.entries(D.bairros).map(([k, b]) => `<option value="${k}"${k === 'praia-da-costa' ? ' selected' : ''}>${b.e} ${b.n}</option>`).join('');
  let ant = 0; const dono = () => { const b = D.bairros[S.value], d = Math.round((b.al + b.ct) / 30), t0 = performance.now(), de = ant; ant = d;
    $('[data-al]').textContent = R$(b.al); $('[data-ct]').textContent = R$(b.ct); $('[data-tri]').textContent = R$((b.al + b.ct) * 3); $('[data-base]').textContent = `A conta: aluguel do meio mais condomínio e IPTU do meio, dividido por 30. Entre os ${b.q} apartamentos para alugar ${b.e} ${b.n}, neste site, em ${dia}.`;
    const x = $('[data-dia]'); if (cal) { x.textContent = d; return; } const k = n => { const p = Math.max(0, Math.min(1, (n - t0) / 900)), e = 1 - Math.pow(1 - p, 3); x.textContent = Math.round(de + (d - de) * e); if (p < 1 && ant === d) requestAnimationFrame(k); }; requestAnimationFrame(k); };
  S.onchange = dono; dono();
}

/* Links: página dentro do site, com endereço próprio (#links) para a bio do Instagram.
   Voltar devolve a pessoa ao ponto em que estava. */
const menu = $('.menu'), topo = $('.topo'); let y0 = 0, tocou = false, veio = false;
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.classList.contains('volta') && veio) { e.preventDefault(); history.back(); return; } if (a) { tocou = a.hash !== '#links'; setTimeout(() => tocou = false, 400); if (a.hash === '#links' && !H.classList.contains('ver-links')) { y0 = scrollY; veio = true; } } }, true);
if ('scrollRestoration' in history) history.scrollRestoration = location.hash === '#links' ? 'manual' : 'auto';
const rota = () => {
  const cel = getComputedStyle(menu).display !== 'none', L = location.hash === '#links' && cel, era = H.classList.contains('ver-links');
  if (location.hash === '#links' && !cel) { $('#onde').scrollIntoView(); return; }
  if (L === era) return;
  H.classList.toggle('ver-links', L); document.title = L ? 'Onde nos encontrar · Aliança Web Imóveis' : 'Aliança Web Imóveis · Vila Velha';
  $$('a', menu).forEach(a => a.hash === '#links' && L ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (!L) veio = false;
  if (L) { history.scrollRestoration = 'manual'; scrollTo({ top: 0, behavior: 'instant' }); }
  else { const al = tocou && location.hash.length > 1 && $(location.hash); if (al && al.id !== 'inicio') al.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: tocou ? 0 : y0, behavior: 'instant' }); }
  tinta();
};
const tinta = () => topo.classList.toggle('solido', scrollY > 60);
addEventListener('scroll', tinta, { passive: true }); addEventListener('hashchange', rota); rota(); tinta();
})();
