// Ferramentas da equipe. Para mudar um texto, edite as mensagens abaixo.
window.FERRAMENTAS = ({ h, ic, copiar, avisar, vazio }) => {
const saudacao = () => { const n = new Date().getHours(); return n >= 5 && n < 12 ? 'Bom dia' : n >= 12 && n < 18 ? 'Boa tarde' : 'Boa noite'; };
const ddmm = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const dia = v => { const [a, m, d] = v.split('-').map(Number); return new Date(a, m - 1, d); };
const br = v => v ? v.split('-').reverse().join('/') : '';
const mencao = id => id ? `${id} | <@${id}>` : '';
const linhas = l => l.map(([k, v]) => `**${k}:** ${v || ''}`.trimEnd()).join('\n');
const pessoa = v => [v.id, v.nome].filter(Boolean).join(' - ');

const ID = { k: 'id', r: 'ID do personagem', p: '1234', num: 1 }, NOME = { k: 'nome', r: 'Nome do personagem', p: 'João Silva' },
  DISC = { k: 'discord', r: 'ID do Discord', p: '123456789012345678', disc: 1 }, PROVAS = { k: 'provas', r: 'Provas (link)', cheio: 1 };

// Formulário que atualiza os textos enquanto a pessoa digita
const montar = ({ campos, saidas, aoMudar }) => {
  const v = {}, els = {}, vis = {}, box = h('div', { class: 'campos' }), out = h('div');
  const saida = saidas.map(s => { const pre = h('pre', { 'aria-live': 'off' }), b = h('button', { class: 'btn', type: 'button', 'aria-label': 'Copiar ' + s.t, onclick: () => copiar(pre.textContent) }, ic('copy'), 'Copiar'); out.append(h('section', { class: 'saida' }, h('header', {}, s.t, b), pre)); return { s, pre, b }; });
  const atualizar = () => { for (const c of campos) { if (c.se) { const on = c.se(v); vis[c.k].hidden = !on; vis[c.k].style.display = on ? '' : 'none'; } }
    const falta = campos.filter(c => c.ob && (!c.se || c.se(v)) && !v[c.k]);
    for (const { s, pre, b } of saida) { const t = falta.length ? '' : s.f(v); pre.textContent = t; b.disabled = !t; }
    dica.textContent = falta.length ? 'Falta preencher: ' + falta.map(c => c.r.toLowerCase()).join(', ') + '.' : ''; aoMudar && aoMudar(v); };
  for (const c of campos) {
    const at = { placeholder: c.p, autocomplete: 'off', inputmode: c.num || c.disc ? 'numeric' : null, name: c.k };
    const e = c.op ? h('select', at, c.op.map(o => h('option', { value: Array.isArray(o) ? o[0] : o }, Array.isArray(o) ? o[1] : o))) : c.area ? h('textarea', at) : h('input', { type: c.tipo || 'text', ...at });
    if (c.val) e.value = c.val(); v[c.k] = e.value; els[c.k] = e;
    const er = c.disc && h('small', { class: 'erro' });
    e.addEventListener('input', () => { v[c.k] = e.value.trim(); if (er) er.textContent = v[c.k] && !/^\d{17,20}$/.test(v[c.k]) ? 'O ID do Discord costuma ter de 17 a 20 números.' : ''; atualizar(); });
    box.append(vis[c.k] = h('label', { class: 'campo' + (c.cheio || c.area ? ' cheio' : '') }, h('span', {}, c.r + (c.ob ? ' *' : '')), e, er, c.dica && h('small', {}, c.dica)));
  }
  const dica = h('p', { class: 'nota' });
  const limpar = () => { for (const c of campos) { els[c.k].value = c.val ? c.val() : c.op ? els[c.k].options[0].value : ''; v[c.k] = els[c.k].value; } box.querySelectorAll('.erro').forEach(e => e.textContent = ''); atualizar(); };
  atualizar();
  return { v, limpar, tela: h('div', { class: 'duas' }, h('section', { class: 'painel' }, h('h2', {}, 'Dados'), box, dica, h('div', { class: 'linha', style: 'margin-top:14px' }, h('button', { class: 'btn', type: 'button', onclick: limpar }, ic('trash-2'), 'Limpar'))), h('section', { class: 'painel' }, h('h2', {}, 'Texto pronto'), out)) }; };

// ---------- Punição de trabalho ----------
const UNIFORME = { Faxineiro: 'calça, sapatos, camiseta e cinto de ferramentas', Lenhador: 'luvas, sapatos, camiseta e calça', Minerador: 'luvas, sapatos, colete refletivo, capacete de segurança, calça e camiseta', Motoboy: 'colete de mototáxi, sapatos, bolsa de entregador, jaqueta e capacete', Lixeiro: 'sapatos, luvas, colete refletivo, camiseta e calça', Caçador: 'roupas fechadas (calça e camisa de manga longa), luvas e sapatos' };
const EXTRA = { Lixeiro: ['veículo', 'caminhão de lixo (trash)'], Caçador: ['arma', 'rifle de caça'] };
const problema = v => { const x = EXTRA[v.prof]; return !x || v.erro === 'uniforme' ? ['uniforme', UNIFORME[v.prof]] : v.erro === 'extra' ? [x[0], x[1]] : ['uniforme e ' + x[0], UNIFORME[v.prof] + ', além de ' + x[1]]; };
const quando = v => { const a = [v.d1, v.d2].filter(Boolean).map(dia), hoje = new Date().toDateString(), am = new Date(Date.now() + 864e5).toDateString();
  return a.map(d => (d.toDateString() === hoje ? 'hoje ' : d.toDateString() === am ? 'amanhã ' : 'no dia ') + `(${ddmm(d)})`).join(' ou '); };
const trabalho = () => montar({ campos: [ { ...ID, ob: 1 }, NOME, { ...DISC, ob: 1 }, { k: 'prof', r: 'Profissão', op: Object.keys(UNIFORME) },
  { k: 'erro', r: 'O que estava errado', op: [['uniforme', 'Uniforme'], ['extra', 'Veículo ou arma'], ['ambos', 'Os dois']], se: v => !!EXTRA[v.prof] },
  { k: 'nivel', r: 'Advertência', op: [['1', '1ª advertência'], ['2', '2ª advertência (punição)']] },
  { k: 'staff', r: 'Quem vai aplicar', p: 'Nome da staff', se: v => v.nivel === '2', ob: 1 }, { k: 'd1', r: 'Data', tipo: 'date', se: v => v.nivel === '2', ob: 1 }, { k: 'd2', r: 'Outra data possível', tipo: 'date', se: v => v.nivel === '2' }, PROVAS ],
  saidas: [ { t: 'Registro da advertência', f: v => linhas([['ID', pessoa(v)], ['ID Discord', mencao(v.discord)], ['Profissão', v.prof], ['Motivo da Advertência', `${problema(v)[0]} fora do padrão no trabalho de ${v.prof.toLowerCase()}`], ['Status', 'Advertência ' + v.nivel], ['Provas', v.provas]]) },
    { t: 'Mensagem para o jogador', f: v => { const [o, c] = problema(v); return v.nivel === '1'
      ? `${saudacao()}! Notamos que você estava trabalhando de ${v.prof.toLowerCase()} com ${o} fora do padrão, por isso registramos uma advertência. ${v.erro === 'extra' && EXTRA[v.prof] ? `Para esse serviço, é necessário usar o ${EXTRA[v.prof][1]}.` : `Pedimos que crie um uniforme condizente com a característica do seu trabalho atual. Contamos com sua criatividade!${v.erro === 'ambos' && EXTRA[v.prof] ? ` Lembrando que, para esse serviço, é necessário usar o ${EXTRA[v.prof][1]}.` : ''}`}\nPróxima infração com seu ID, uma punição entrará em vigor.`
      : `${saudacao()}! Esta é a sua 2ª advertência por ${o} fora do padrão no trabalho de ${v.prof.toLowerCase()}. Com isso, você receberá uma punição de 24 horas, aplicada por ${v.staff} ${quando(v)}.`; } } ] }).tela;

// ---------- Punição por nome ----------
const nomeRuim = () => montar({ campos: [{ ...DISC, ob: 1 }, { ...ID, ob: 1 }, { ...NOME, ob: 1, r: 'Nome atual do personagem', cheio: 1 }],
  saidas: [ { t: 'Registro da punição', f: v => linhas([['ID Discord', mencao(v.discord)], ['ID e Nome do Personagem', pessoa(v)], ['Motivo', 'Nome inadequado'], ['Punição', 'Banido até alterar o nome']]) },
    { t: 'Resumo em uma linha', f: v => `${mencao(v.discord)} - ${pessoa(v)} - Banido até alterar o nome - Nome inadequado` },
    { t: 'Mensagem para o jogador', f: () => `${saudacao()}! Seu acesso ao COMPLEXO GG está suspenso porque o nome do seu personagem não segue as regras.\n\nO nome precisa ser um que pudesse ser registrado em cartório, com nome e sobrenome e iniciais maiúsculas. Exemplo: João Silva.\n\nNão são aceitos: duplo sentido, apelidos, diminutivos, nomes inventados, símbolos, números ou letras repetidas.\n\nPara voltar a jogar, fale com alguém da equipe de suporte e faça a troca do nome.\n\nEquipe de Suporte - COMPLEXO GG` } ] }).tela;

// ---------- Troca de nome ----------
const troca = () => montar({ campos: [{ k: 'trat', r: 'Tratamento', op: [['o', 'o'], ['a', 'a']] }, { k: 'staff', r: 'Quem vai atender', p: 'Nome da staff', ob: 1 }, { k: 'd1', r: 'De (opcional)', tipo: 'date' }, { k: 'd2', r: 'Até (opcional)', tipo: 'date', dica: 'Sem datas, o texto usa hoje e amanhã.' }],
  saidas: [{ t: 'Convite para a troca', f: v => { const h0 = new Date(), a = new Date(h0.getFullYear(), h0.getMonth(), h0.getDate() + 1); if (v.d1 && v.d2 && v.d2 < v.d1) return '';
    const q = v.d1 && v.d2 && v.d1 !== v.d2 ? `entre ${ddmm(dia(v.d1))} e ${ddmm(dia(v.d2))}` : v.d1 || v.d2 ? `no dia ${ddmm(dia(v.d1 || v.d2))}` : `hoje (${ddmm(h0)}) ou amanhã (${ddmm(a)})`;
    return `${saudacao()}! Precisamos que você troque o nome do seu personagem no COMPLEXO GG. Procure ${v.trat} ${v.staff} ${q} para fazer a alteração. Sem retorno dentro desse prazo, será aplicada uma punição.`; } },
    { t: 'Pergunta rápida', f: () => 'Olá! Qual o melhor horário para você participar de uma reunião?' }] }).tela;

// ---------- Verificar perfil ----------
const perfil = () => { const box = h('div'), pre = h('pre'), b = h('button', { class: 'btn', type: 'button', onclick: () => copiar(pre.textContent) }, ic('copy'), 'Copiar');
  const calc = () => { pre.textContent = [...box.children].map(l => [...l.querySelectorAll('input')].map(i => i.value.trim())).filter(x => x[0]).map(([i, m]) => mencao(i) + (m ? ' - ' + m : '')).join('\n'); b.disabled = !pre.textContent; };
  const add = foco => { const i = h('input', { placeholder: 'ID do Discord', 'aria-label': 'ID do Discord', inputmode: 'numeric', autocomplete: 'off' }), l = h('div', { class: 'perfil' }, h('div', { class: 'campo' }, i), h('div', { class: 'campo' }, h('input', { placeholder: 'Motivo', 'aria-label': 'Motivo', autocomplete: 'off' })), h('button', { class: 'redondo', type: 'button', 'aria-label': 'Remover linha', onclick: () => { l.remove(); if (!box.children.length) add(); calc(); } }, ic('x')));
    l.addEventListener('input', calc); box.append(l); if (foco) i.focus(); };
  add(); calc();
  return h('div', { class: 'duas' }, h('section', { class: 'painel' }, h('h2', {}, 'Perfis'), box, h('div', { class: 'linha' }, h('button', { class: 'btn', type: 'button', onclick: () => add(true) }, ic('plus'), 'Adicionar linha'), h('button', { class: 'btn', type: 'button', onclick: () => { box.replaceChildren(); add(); calc(); } }, ic('trash-2'), 'Limpar'))),
    h('section', { class: 'painel' }, h('h2', {}, 'Texto pronto'), h('section', { class: 'saida' }, h('header', {}, 'Lista para o Discord', b), pre))); };

// ---------- Relatórios ----------
const MODELOS = {
  'Ausência do suporte': { c: [ID, NOME, DISC, { k: 'tempo', r: 'Tempo', p: '10 dias' }, PROVAS], f: v => linhas([['ID e Nome do Personagem', pessoa(v)], ['ID Discord', v.discord], ['Tempo', v.tempo], ['Provas', v.provas]]) },
  'Revogação ou reativação': { c: [DISC,{ k: 'status', r: 'Status', op: ['Aprovado', 'Reprovado', 'Revogado', 'Reativado'] }, { k: 'm1', r: 'Motivo da ausência', area: 1 }, { k: 'm2', r: 'Motivo da decisão', area: 1 }], f: v => linhas([['Nome/Discord', v.discord && `<@${v.discord}>`], ['ID Discord', v.discord], ['Status', v.status], ['Motivo da Ausência', v.m1], ['Motivo da Decisão', v.m2]]) },
  'Loja VIP (Tebex)': { c: [ID, NOME, DISC, { k: 'real', r: 'Nome completo' }, { k: 'email', r: 'E-mail', tipo: 'email' }, { k: 'data', r: 'Data da compra', tipo: 'date' }, { k: 'tr', r: 'ID da transação' }, { k: 'comp', r: 'Comprovante (link)' }], f: v => linhas([['ID e Nome do Personagem', pessoa(v)], ['ID Discord', v.discord], ['Nome Completo', v.real], ['E-mail', v.email], ['Data da Compra', br(v.data)], ['ID Transação', v.tr], ['Comprovante', v.comp]]) },
  'Troca de Steam': { c: [ID, NOME, DISC, { k: 'a', r: 'Steam antiga', p: 'steam:1100001...' }, { k: 'b', r: 'Steam nova', p: 'steam:1100001...' }, { k: 'motivo', r: 'Motivo', area: 1 }], f: v => linhas([['ID Discord', v.discord], ['Steam Antiga', v.a], ['Steam Nova', v.b], ['ID e Nome do Personagem', pessoa(v)], ['Motivo', v.motivo]]) },
  'Troca de Discord': { c: [ID, NOME, { ...DISC, k: 'a', r: 'ID do Discord antigo' }, { ...DISC, k: 'b', r: 'ID do Discord novo' }, { k: 'hex', r: 'Steam HEX', p: '1100001...', cheio: 1 }, { k: 'motivo', r: 'Motivo', area: 1 }], f: v => linhas([['Discord ID Antigo', v.a], ['Discord ID Novo', v.b], ['Steam HEX', v.hex], ['ID e Nome do Personagem', pessoa(v)], ['Motivo', v.motivo]]) },
  'Banimento': { c: [{ ...DISC, cheio: 1 }, { k: 'motivo', r: 'Motivo', area: 1 }, PROVAS], f: v => linhas([['ID Discord', v.discord && `<@${v.discord}>`], ['Motivo', v.motivo], ['Provas', v.provas]]) },
  'Multa de veículo abandonado': { c: [{ k: 'data', r: 'Data', tipo: 'date', val: () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, 0), String(d.getDate()).padStart(2, 0)].join('-'); } }, { k: 'hora', r: 'Hora', tipo: 'time', val: () => new Date().toTimeString().slice(0, 5) }, { k: 'tipo', r: 'Veículo', p: 'caminhão de lixo' }, { k: 'valor', r: 'Valor da multa (R$)', p: '4.000' }, { k: 'nome', r: 'Nome do proprietário' }, { ...ID, r: 'ID do proprietário' }, { k: 'local', r: 'Local e situação', p: 'atrás do banco da praça, bloqueando a passagem', area: 1 }],
    f: v => v.tipo || v.local || v.nome ? linhas([['Ocorrência', 'Veículo abandonado'], ['Data', br(v.data)], ['Hora', v.hora], ['Veículo', v.tipo], ['Local', v.local], ['Proprietário', [v.nome, v.id && 'ID ' + v.id].filter(Boolean).join(' - ')], ['Multa', v.valor && 'R$ ' + v.valor]]) : '' } };
const relatorios = () => { const alvo = h('div'), s = h('select', { onchange: () => abrir() }, Object.keys(MODELOS).map(m => h('option', {}, m)));
  const abrir = () => { const m = MODELOS[s.value]; alvo.replaceChildren(montar({ campos: m.c, saidas: [{ t: s.value, f: v => m.c.some(c => !c.op && !c.val && v[c.k]) ? m.f(v) : '' }] }).tela); };
  abrir(); return h('div', {}, h('label', { class: 'campo', style: 'max-width:380px;margin-bottom:16px' }, h('span', {}, 'Tipo de relatório'), s), alvo); };

// ---------- Entrevista (salva só neste navegador) ----------
const K = 'cpx.entrevistas', RUMOS = ['Livre', 'Polícia', 'Mecânica', 'Hospital', 'Ilegal', 'Outro'];
const ler = () => { try { const l = JSON.parse(localStorage.getItem(K)); return Array.isArray(l) ? l : []; } catch { return []; } };
const gravar = l => { try { localStorage.setItem(K, JSON.stringify(l)); return true; } catch { avisar('Este navegador não deixou salvar. Copie o texto antes de sair.'); return false; } };
const idade = v => { if (!v) return ''; const n = dia(v), a = new Date(); let i = a.getFullYear() - n.getFullYear(); if (a.getMonth() < n.getMonth() || (a.getMonth() === n.getMonth() && a.getDate() < n.getDate())) i--; return i >= 0 && i < 120 ? i : ''; };
const ficha = e => linhas([[e.ok ? 'Nome do Aprovado (IRL)' : 'Nome do Reprovado (IRL)', e.nome], ['Data de Nascimento', e.nasc && `${br(e.nasc)} (${idade(e.nasc)} anos)`], ['ID Discord', mencao(e.discord)], ['Número da Entrevista', e.num], ['Rumo', e.rumo], [e.ok ? 'Observações' : 'Motivo', e.obs || (e.ok ? '' : 'Não informado')]].filter(x => x[1]));
const entrevista = () => {
  const raiz = h('div'), placar = h('div', { class: 'placar' }), hist = h('section', { class: 'painel', style: 'margin-top:16px' });
  const form = montar({ campos: [{ k: 'nome', r: 'Nome completo (IRL)', cheio: 1 }, { k: 'nasc', r: 'Data de nascimento', tipo: 'date' }, { k: 'num', r: 'Nº da entrevista', num: 1 }, { ...DISC, ob: 1 }, { k: 'rumo', r: 'Rumo', op: ['', ...RUMOS] }, { k: 'outro', r: 'Qual rumo?', se: v => v.rumo === 'Outro', cheio: 1 }, { k: 'obs', r: 'Observações ou motivo da reprovação', area: 1 }],
    saidas: [{ t: 'Se aprovar', f: v => ficha({ ...v, rumo: v.rumo === 'Outro' ? v.outro : v.rumo, ok: true }) }, { t: 'Se reprovar', f: v => ficha({ ...v, rumo: v.rumo === 'Outro' ? v.outro : v.rumo, ok: false }) }] });
  const salvar = ok => { const v = form.v, rumo = v.rumo === 'Outro' ? v.outro : v.rumo; if (!v.discord) return avisar('Preencha o ID do Discord.');
    if (ok && (!v.nome || !v.nasc)) return avisar('Para aprovar, preencha nome e data de nascimento.');
    if (!gravar([...ler(), { nome: v.nome, nasc: v.nasc, discord: v.discord, num: v.num, rumo, tipo: v.rumo, obs: v.obs, ok, em: Date.now() }])) return; form.limpar(); pintar(); avisar(ok ? 'Entrevista aprovada e salva' : 'Entrevista reprovada e salva'); };
  let filtro = 'Aprovados';
  const pintar = () => { const l = ler(), ap = l.filter(e => e.ok);
    placar.replaceChildren(...[['Total', l.length], ['Aprovados', ap.length], ['Reprovados', l.length - ap.length], ...RUMOS.map(r => [r, ap.filter(e => e.tipo === r).length])].map(([t, n]) => h('div', {}, h('b', {}, n), h('span', {}, t))));
    const vis = l.map((e, n) => ({ e, n })).filter(({ e }) => filtro === 'Todos' || (filtro === 'Aprovados' ? e.ok : filtro === 'Reprovados' ? !e.ok : e.ok && e.tipo === filtro)).reverse();
    const sel = h('select', { 'aria-label': 'Mostrar', onchange: e => { filtro = e.target.value; pintar(); } }, ['Aprovados', 'Reprovados', 'Todos', ...RUMOS].map(o => h('option', { selected: o === filtro }, o)));
    const texto = () => [...vis].reverse().map(x => ficha(x.e)).join('\n\n');
    hist.replaceChildren(h('h2', {}, 'Entrevistas salvas'), h('div', { class: 'linha' }, h('div', { class: 'campo' }, sel), h('button', { class: 'btn', type: 'button', disabled: !vis.length, onclick: () => copiar(texto(), `${vis.length} copiada(s)`) }, ic('copy'), 'Copiar lista'),
      h('button', { class: 'btn', type: 'button', disabled: !l.length, onclick: () => { const u = URL.createObjectURL(new Blob([l.map(e => ficha(e) + `\n**Status:** ${e.ok ? 'Aprovado' : 'Reprovado'}\n**Salvo em:** ${new Date(e.em).toLocaleString('pt-BR')}`).join('\n\n')], { type: 'text/plain;charset=utf-8' })); h('a', { href: u, download: `entrevistas-${new Date().toISOString().slice(0, 10)}.txt` }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); } }, ic('download'), 'Baixar TXT'),
      h('button', { class: 'btn per', type: 'button', disabled: !l.length, onclick: () => { if (confirm(`Apagar as ${l.length} entrevistas salvas neste navegador? Não dá para desfazer.`)) { gravar([]); pintar(); } } }, ic('trash-2'), 'Apagar tudo')),
      vis.length ? h('ul', { class: 'reg', style: 'margin-top:14px' }, vis.map(({ e, n }) => h('li', {}, h('div', { class: 'q' }, e.nome || e.discord, h('small', {}, [e.num && 'Entrevista ' + e.num, e.rumo, new Date(e.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })].filter(Boolean).join(' · '))), h('span', { class: 'pil' + (e.ok ? ' ok' : '') }, e.ok ? 'Aprovado' : 'Reprovado'),
        h('button', { class: 'redondo', style: 'width:40px;height:40px', type: 'button', 'aria-label': 'Copiar ficha', onclick: () => copiar(ficha(e)) }, ic('copy')), h('button', { class: 'redondo', style: 'width:40px;height:40px', type: 'button', 'aria-label': 'Apagar ficha', onclick: () => { if (confirm('Apagar esta entrevista?')) { const a = ler(); a.splice(n, 1); gravar(a); pintar(); } } }, ic('trash-2'))))) : vazio('Nenhuma entrevista nesta lista.'),
      h('p', { class: 'nota' }, 'As entrevistas ficam só neste navegador. Outras pessoas da equipe não veem, e limpar os dados do navegador apaga tudo. Baixe o TXT para guardar.')); };
  form.tela.querySelector('.linha').prepend(h('button', { class: 'btn pri', type: 'button', onclick: () => salvar(true) }, ic('check'), 'Aprovar'), h('button', { class: 'btn per', type: 'button', onclick: () => salvar(false) }, ic('x'), 'Reprovar'));
  pintar(); raiz.append(placar, form.tela, hist); return raiz; };

return [
  { s: 'entrevista', t: 'Entrevista', ic: 'mic', d: 'Aprove, reprove e guarde as fichas', tela: entrevista },
  { s: 'punicao-trabalho', t: 'Punição de trabalho', ic: 'shield-alert', d: 'Advertência por uniforme, veículo ou arma', tela: trabalho },
  { s: 'punicao-nome', t: 'Punição por nome', ic: 'user-x', d: 'Registro e mensagem de nome inadequado', tela: nomeRuim },
  { s: 'troca-nome', t: 'Troca de nome', ic: 'calendar-clock', d: 'Convite com data para trocar o nome', tela: troca },
  { s: 'verificar-perfil', t: 'Verificar perfil', ic: 'user-check', d: 'Lista de menções com o motivo', tela: perfil },
  { s: 'relatorios', t: 'Relatórios', ic: 'file-text', d: 'Sete modelos prontos para copiar', tela: relatorios } ];
};
