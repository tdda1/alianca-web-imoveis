/* a frase que se responde: cada palavra dourada e uma lista. Usada em Anunciar e em Documentos. */
window.dizer = (LISTA, st, mudou) => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], caixas = $$('.troca');
  const fecha = f => caixas.forEach(x => { if (!x.classList.contains('aberta')) return; x.classList.remove('aberta'); const b = x.querySelector('button'); b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-activedescendant'); if (f) b.focus({ preventScroll: true }); });
  const poe = () => caixas.forEach(x => { const c = x.dataset.c, d = LISTA[c], v = d.op.find(o => o[0] === st[c]); x.querySelector('button').textContent = v ? v[1] : d.vazio; $$('li', x).forEach(l => l.setAttribute('aria-selected', l.dataset.k === st[c])); });
  caixas.forEach(x => {
    const c = x.dataset.c, d = LISTA[c]; x.innerHTML = `<button type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="l-${c}"></button><ul id="l-${c}" role="listbox" aria-label="${d.rot}">${d.op.map(o => `<li role="option" id="o-${c}-${o[0]}" data-k="${o[0]}">${o[1]}</li>`).join('')}</ul>`;
    const b = x.querySelector('button'), ls = $$('li', x); let f = -1;
    const foca = i => { f = (i + ls.length) % ls.length; ls.forEach((l, k) => l.classList.toggle('foco', k === f)); ls[f].scrollIntoView({ block: 'nearest' }); b.setAttribute('aria-activedescendant', ls[f].id); };
    const abre = () => { fecha(); x.classList.add('aberta'); b.setAttribute('aria-expanded', 'true'); const u = x.querySelector('ul'); u.style.translate = ''; if (getComputedStyle(u).position === 'fixed') u.scrollTop = 0; const r = u.getBoundingClientRect(), s = getComputedStyle(u).position === 'fixed' ? 0 : Math.min(0, innerWidth - 16 - r.right) || Math.max(0, 8 - r.left); u.style.translate = s + 'px 0'; foca(Math.max(0, ls.findIndex(l => l.dataset.k === st[c]))); };
    const escolhe = l => { st[c] = l.dataset.k; fecha(1); poe(); mudou(c); };
    b.onclick = () => x.classList.contains('aberta') ? fecha(1) : abre();
    x.addEventListener('keydown', e => { const on = x.classList.contains('aberta'); if (e.key === 'Escape') fecha(1); else if (e.key === 'Tab') fecha(); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); on ? foca(f + (e.key === 'ArrowDown' ? 1 : -1)) : abre(); } else if (on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); escolhe(ls[f]); } });
    ls.forEach(l => { l.onclick = () => escolhe(l); });
  });
  addEventListener('pointerdown', e => { if (!e.target.closest('.troca')) fecha(); });
  poe(); mudou();
};
