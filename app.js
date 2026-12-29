(() => {
'use strict';
const D = window.DADOS, $ = s => document.querySelector(s), main = $('#conteudo');
const h = (t, a = {}, ...f) => { const e = document.createElement(t);
  for (const [k, v] of Object.entries(a)) { if (v == null || v === false) continue; k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v === true ? '' : v); }
  e.append(...f.flat(3).filter(x => x != null && x !== false)); return e; };
const ic = n => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), u = document.createElementNS(N, 'use'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const itens = q => q === 1 ? '1 item' : q.toLocaleString('pt-BR') + ' itens';

let tm; const avisar = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => a.classList.remove('on'), 1800); };
const copiar = async (t, msg) => {
  let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; }
  catch { const x = h('textarea', { style: 'position:fixed;opacity:0' }); x.value = t; document.body.append(x); x.select(); try { ok = document.execCommand('copy'); } catch {} x.remove(); }
  avisar(ok ? (msg || 'Copiado') : 'Não deu para copiar. Selecione o texto e copie à mão.'); return ok; };

// Índice
const cat = new Map(D.cats.map(c => [c.s, c]));
const filhos = s => D.cats.filter(c => c.p === s);
const caminho = c => c.p ? [...caminho(cat.get(c.p)), c] : [c];
const total = c => c.i.length + filhos(c.s).reduce((a, f) => a + total(f), 0);
const TODOS = D.cats.flatMap(c => { const onde = caminho(c).map(x => x.t).join(' › ');
  return c.i.map(i => ({ i, c, onde, nome: norm(i.n), cods: i.c.map(x => x[0].toLowerCase()), txt: norm([i.n, i.o || '', onde, ...i.c.flat()].join(' ')) })); });
const buscar = (q, lista) => { const p = norm(q).split(/\s+/).filter(Boolean), j = norm(q).trim();
  const nota = x => x.cods.includes(j) ? 0 : x.nome === j ? 1 : x.nome.startsWith(j) || x.cods.some(c => c.startsWith(j)) ? 2 : p.every(w => x.nome.includes(w)) ? 3 : 4;
  return lista.filter(x => p.every(w => x.txt.includes(w))).map(x => [nota(x), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };

// Peças
// versão embalada: ícone de caixa na frente do código; o rótulo aparece ao parar o mouse
const botaoCod = (c, rotulo) => { const b = h('button', { class: 'cod' + (rotulo ? ' curto' : ''), type: 'button', title: rotulo, 'aria-label': 'Copiar código ' + (rotulo ? rotulo + ' ' : '') + c }, rotulo && ic('package'), h('span', {}, c), ic('copy'));
  b.onclick = async () => { if (!await copiar(c, 'Copiado: ' + c)) return; b.classList.add('foi'); b.lastChild.replaceWith(ic('check')); setTimeout(() => { b.classList.remove('foi'); b.lastChild.replaceWith(ic('copy')); }, 1400); }; return b; };
const cartao = (x, onde) => { const { i } = x, k = i.n.indexOf('•');
  return h('article', { class: 'item' },
    h('div', { class: 'img' }, i.g ? h('img', { src: 'img/' + i.g, alt: '', loading: 'lazy', decoding: 'async' }) : ic('camera')),
    h('div', { class: 'tx' }, h('h3', {}, k > 0 ? [i.n.slice(0, k).trim(), h('span', {}, ' · ' + i.n.slice(k + 1).trim())] : i.n),
      !i.b && i.o && h('p', {}, i.o), onde && h('a', { class: 'de', href: '#/' + x.c.s }, x.onde),
      (i.b ? [botaoCod(i.c[0][0])] : i.c.map(c => c !== i.c[0] && c[0].startsWith('PACKED_' + i.c[0][0]) ? botaoCod(c[0], c[1]) : [c[1] && h('div', { class: 'rot' }, c[1]), botaoCod(c[0])])),
      i.b && h('button', { class: 'ver', type: 'button', onclick: () => abrirMais(i) }, ic('eye'), i.b),
      i.f && h('button', { class: 'ver', type: 'button', onclick: () => abrirFoto(i) }, ic('eye'), 'Ver foto do interior'))); };
const abrirFoto = i => { const d = $('#foto'); d.querySelector('p').textContent = i.n; d.querySelector('img').src = 'img/' + i.f; d.querySelector('img').alt = i.n; d.showModal(); };
// item com botão (campo b): o card mostra só o 1º código; a janela traz todas as versões e o texto
const abrirMais = i => { const d = $('#mais'); d.querySelector('p').textContent = i.n;
  d.querySelector('.corpo').replaceChildren(...[i.o && h('p', { class: 'txt' }, i.o), ...i.c.map(c => [c[1] && h('div', { class: 'rot' }, c[1]), botaoCod(c[0])])].flat().filter(Boolean)); d.showModal(); };
for (const id of ['foto', 'mais']) $('#' + id).addEventListener('click', e => { if (e.target.id === id) e.target.close(); });
const vazio = t => h('div', { class: 'vazio' }, ic('inbox'), h('p', {}, t));
const lista = (l, onde, passo = 60) => { const box = h('div'), g = h('div', { class: 'itens' }); let n = 0;
  const bt = h('button', { class: 'btn mais', type: 'button', onclick: () => mais() });
  const mais = () => { g.append(...l.slice(n, n + passo).map(x => cartao(x, onde))); n += passo; const r = l.length - n; if (r > 0) bt.textContent = `Mostrar mais (${r.toLocaleString('pt-BR')})`; else bt.remove(); };
  box.append(g, bt); mais(); return box; };
const secao = c => h('a', { class: 'secao', href: '#/' + c.s }, h('div', { class: 'bola' }, ic(caminho(c)[0].ic)), h('div', {}, h('b', {}, c.t), h('small', {}, itens(total(c)))));
const secaoF = f => h('a', { class: 'secao', href: '#/ferramentas/' + f.s }, h('div', { class: 'bola' }, ic(f.ic)), h('div', {}, h('b', {}, f.t), h('small', {}, f.d)));
const capa = src => h('div', { class: 'capa' }, h('img', { src: 'img/' + src, alt: '', fetchpriority: 'high' }));
const cab = (t, sub, extra) => h('div', { class: 'cab' }, h('div', {}, h('h1', {}, t), sub && h('p', {}, sub)), extra);
const trilha = l => h('nav', { class: 'trilha', 'aria-label': 'Caminho' }, h('a', { href: '#/' }, 'Início'), l.map(([t, u]) => [ic('chevron-right'), u ? h('a', { href: u }, t) : h('span', {}, t)]));

// Telas
const inicio = () => [capa(D.capa), cab('Support', `${itens(TODOS.length)} com código de spawn. Toque no código para copiar.`),
  h('div', { class: 'grade' }, filhos('').map(secao)), h('h2', { class: 'sub' }, 'Ferramentas da equipe'), h('div', { class: 'grade' }, F.map(secaoF))];
const categoria = c => { const cam = caminho(c), sub = filhos(c.s), l = TODOS.filter(x => x.c === c), alvo = h('div');
  const por = q => { const r = q.trim() ? buscar(q, l) : l; alvo.replaceChildren(r.length ? lista(r) : vazio('Nenhum item com esse nome nesta página.')); };
  const filtro = l.length > 12 && h('label', { class: 'busca filtro' }, ic('search'), h('input', { type: 'search', placeholder: 'Filtrar nesta página', 'aria-label': 'Filtrar nesta página', oninput: e => por(e.target.value) }));
  if (l.length) por('');
  return [c.cv && capa(c.cv), trilha(cam.map((x, k) => [x.t, k < cam.length - 1 && '#/' + x.s])), cab(c.t, (c.d ? c.d + ' ' : '') + itens(total(c)) + (c.d ? '.' : ''), filtro),
    sub.length > 0 && h('div', { class: 'grade' }, sub.map(secao)), l.length > 0 && alvo, !l.length && !sub.length && vazio('Nada cadastrado aqui ainda.')]; };
const resultados = q => { const r = buscar(q, TODOS); return [cab('Busca', r.length ? `${itens(r.length)} para “${q}”` : null), r.length ? lista(r, true) : vazio(`Nada encontrado para “${q}”. Tente outra parte do nome ou do código.`)]; };

// Menu
const F = window.FERRAMENTAS({ h, ic, copiar, avisar, vazio });
const li = (u, icone, t, n, dentro) => h('li', {}, h('a', { href: u }, icone && ic(icone), h('span', {}, t), n != null && h('i', {}, n)), dentro);
const menu = rota => { const ramo = (p) => filhos(p).map(c => { const f = filhos(c.s), ab = f.length && (rota === c.s || rota.startsWith(c.s + '/')); return li('#/' + c.s, c.ic, c.t, total(c), ab ? h('ul', {}, ramo(c.s)) : null); });
  $('#nav').replaceChildren(h('ul', {}, li('#/', 'home', 'Início')), h('h2', {}, 'Itens'), h('ul', {}, ramo('')), h('h2', {}, 'Ferramentas'), h('ul', {}, F.map(f => li('#/ferramentas/' + f.s, f.ic, f.t))));
  $('#nav').querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === '#/' + rota) a.setAttribute('aria-current', 'page'); }); };
const gaveta = on => { document.documentElement.classList.toggle('aberto', on); $('#abrir').setAttribute('aria-expanded', on); if (on) $('#nav a').focus(); };

const campo = $('#busca'); let ultima = null;
const rotear = () => { const cru = location.hash.replace(/^#\/?/, ''); let q = '';
  if (cru.startsWith('busca/')) { try { q = decodeURIComponent(cru.slice(6)); } catch {} }
  const rota = q ? '' : cru, f = rota.startsWith('ferramentas/') && F.find(x => 'ferramentas/' + x.s === rota), c = cat.get(rota);
  let tela, t;
  if (q) { tela = resultados(q); t = 'Busca'; }
  else if (f) { tela = [trilha([['Ferramentas'], [f.t]]), cab(f.t, f.d), f.tela()]; t = f.t; }
  else if (c) { tela = categoria(c); t = c.t; }
  else if (!rota) { tela = inicio(); t = ''; }
  else { tela = [cab('Página não encontrada'), vazio('Esse endereço não existe mais.'), h('a', { class: 'btn', href: '#/' }, ic('arrow-left'), 'Voltar ao início')]; t = 'Não encontrada'; }
  main.replaceChildren(...tela.flat(3).filter(Boolean)); document.title = (t ? t + ' · ' : '') + 'Support · Complexo';
  menu(q ? 'busca' : rota); if (document.activeElement !== campo) campo.value = q;
  if (!q || ultima !== 'busca') scrollTo(0, 0); if (ultima !== null && !q && document.activeElement !== campo) main.focus({ preventScroll: true });
  ultima = q ? 'busca' : rota; gaveta(false); };
history.scrollRestoration = 'manual';
let td; campo.addEventListener('input', () => { clearTimeout(td); td = setTimeout(() => { const q = campo.value.trim(), u = q ? '#/busca/' + encodeURIComponent(q) : '#/';
  if (location.hash.startsWith('#/busca/') || !q) history.replaceState(null, '', u); else history.pushState(null, '', u); rotear(); }, 110); });
addEventListener('hashchange', () => { if (!location.hash.startsWith('#/busca/')) campo.blur(); rotear(); });
addEventListener('popstate', () => { if (!location.hash.startsWith('#/busca/')) campo.blur(); });
addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); campo.focus(); campo.select(); } if (e.key === 'Escape' && document.documentElement.classList.contains('aberto')) { gaveta(false); $('#abrir').focus(); } });
$('#abrir').onclick = () => gaveta(true); $('#fundo').onclick = () => gaveta(false);
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) gaveta(false); });
const pintar = () => $('#tema use').setAttribute('href', document.documentElement.dataset.theme === 'dark' ? '#i-sun' : '#i-moon');
$('#tema').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('cpx.tema', t); } catch {} pintar(); };
$('#ano').textContent = Math.max(2026, new Date().getFullYear());
pintar(); rotear();
})();
