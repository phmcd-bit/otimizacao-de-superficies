/* =============================================================
   MÓDULO 4 — INTERFACE (gráficos e painel)
   Apenas apresenta os resultados dos módulos matemáticos.
   ============================================================= */

const estado = {
  P: { x: 0, y: 0 },
  theta: 0,
  mapa: 'cota',
  aba: 'terreno',
  plataforma: 'restrita',
  m: 0.02,
};
let cache = {};

const CORES_TIPO = { 'Máximo local': '#c0392b', 'Mínimo local': '#2471a3', 'Ponto de sela': '#d68910', 'Inconclusivo': '#777' };
const ESCALA_TERRENO = [
  [0, '#3d6e8f'], [0.2, '#7fa88a'], [0.45, '#c9c38a'], [0.7, '#b98a5a'], [0.9, '#8a5a3c'], [1, '#f2efe8'],
];
const ESCALA_DECL = [
  [0, '#2e7d4f'], [5 / 40, '#2e7d4f'], [5 / 40, '#9cc46a'], [15 / 40, '#9cc46a'],
  [15 / 40, '#e8b04a'], [30 / 40, '#e8b04a'], [30 / 40, '#c0392b'], [1, '#c0392b'],
];

const $ = id => document.getElementById(id);
const fmt = (v, d = 3) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v, d = 2) => fmt(100 * v, d) + '%';

/* ---------------- Recalcular tudo ---------------- */
function recalcular() {
  cache.sup = amostrarSuperficie(1);
  cache.criticos = pontosCriticos();
  cache.globais = extremosGlobais(cache.criticos);
  cache.malha = malhaAmostral(5);
  cache.local = melhorLocalObra();
  atualizarTudo();
}

function atualizarTudo() {
  painelTerreno();
  painelPonto();
  painelCriticos();
  painelNivelamento();
  desenhar3D();
  desenhar2D();
}

function plataformaAtual() {
  if (estado.plataforma === 'horizontal') return plataformaHorizontal(cache.malha);
  if (estado.plataforma === 'livre') return planoLivre(cache.malha);
  return planoComRestricao(cache.malha, estado.m);
}

/* ---------------- Gráfico 3D ---------------- */
function desenhar3D() {
  const { xs, ys, z } = cache.sup;
  const traces = [{
    type: 'surface', x: xs, y: ys, z, colorscale: ESCALA_TERRENO, showscale: false, name: 'Terreno',
    contours: { z: { show: true, usecolormap: false, color: 'rgba(40,40,40,0.35)', width: 1, start: 90, end: 115, size: 1 } },
    lighting: { ambient: 0.65, diffuse: 0.7, specular: 0.1, roughness: 0.9 },
    hovertemplate: 'x=%{x:.1f}  y=%{y:.1f}<br>z=%{z:.2f} m<extra></extra>',
  }];

  traces.push({
    type: 'scatter3d', mode: 'markers', name: 'Pontos críticos',
    x: cache.criticos.map(p => p.x), y: cache.criticos.map(p => p.y), z: cache.criticos.map(p => p.z + 0.3),
    text: cache.criticos.map(p => p.tipo),
    marker: { size: 6, color: cache.criticos.map(p => CORES_TIPO[p.tipo]), line: { color: '#fff', width: 1 } },
    hovertemplate: '%{text}<br>(%{x:.2f}, %{y:.2f})<br>z=%{z:.2f}<extra></extra>',
  });

  const { x: px, y: py } = estado.P;
  traces.push({ type: 'scatter3d', mode: 'markers', name: 'P', x: [px], y: [py], z: [f(px, py) + 0.3],
    marker: { size: 7, color: '#111', symbol: 'diamond' }, hoverinfo: 'skip' });

  if (estado.aba === 'ponto' && $('mostrarTangente').checked) {
    const T = planoTangente(px, py), r = 12, n = 13;
    const gx = [], gy = [], gz = [];
    for (let i = 0; i < n; i++) gx.push(px - r + 2 * r * i / (n - 1));
    for (let j = 0; j < n; j++) gy.push(py - r + 2 * r * j / (n - 1));
    for (const y of gy) gz.push(gx.map(x => T.L(x, y)));
    traces.push({ type: 'surface', x: gx, y: gy, z: gz, showscale: false, opacity: 0.7, name: 'Plano tangente',
      colorscale: [[0, '#5b8def'], [1, '#5b8def']], hoverinfo: 'skip' });
  }

  if (estado.aba === 'ponto' && $('mostrarAgua').checked) {
    const c = caminhoDaAgua(px, py);
    traces.push({ type: 'scatter3d', mode: 'lines', name: 'Água', x: c.map(p => p[0]), y: c.map(p => p[1]),
      z: c.map(p => p[2] + 0.2), line: { color: '#1e88e5', width: 7 }, hoverinfo: 'skip' });
  }

  if (estado.aba === 'nivelamento') {
    const pl = plataformaAtual();
    const ext = [DOMINIO.min, DOMINIO.max];
    traces.push({ type: 'surface', x: ext, y: ext, z: ext.map(y => ext.map(x => pl.a * x + pl.b * y + pl.c)),
      showscale: false, opacity: 0.6, colorscale: [[0, '#7e57c2'], [1, '#7e57c2']], name: 'Plataforma', hoverinfo: 'skip' });
  }

  Plotly.react('grafico3d', traces, {
    margin: { l: 0, r: 0, t: 0, b: 0 }, showlegend: false, uirevision: 'fixo',
    scene: {
      xaxis: { title: 'x (m)' }, yaxis: { title: 'y (m)' }, zaxis: { title: 'z (m)' },
      aspectmode: 'manual', aspectratio: { x: 1, y: 1, z: 0.35 },
      camera: { eye: { x: -1.5, y: -1.5, z: 0.9 } },
    },
  }, { responsive: true, displaylogo: false });

  $('legenda3d').innerHTML = Object.entries(CORES_TIPO).slice(0, 3)
    .map(([k, c]) => `<span style="color:${c}">●</span> ${k}`).join(' &nbsp; ');
}

/* ---------------- Mapa 2D ---------------- */
function desenhar2D() {
  const { xs, ys, z, decl } = cache.sup;
  const traces = [];
  if (estado.mapa === 'cota') {
    traces.push({ type: 'contour', x: xs, y: ys, z, colorscale: ESCALA_TERRENO, name: 'Cota',
      contours: { start: 90, end: 115, size: 1, showlabels: true, labelfont: { size: 9, color: '#333' } },
      line: { width: 0.6, color: 'rgba(0,0,0,0.35)' }, colorbar: { title: 'z (m)', thickness: 12 },
      hovertemplate: 'x=%{x:.1f}  y=%{y:.1f}<br>z=%{z:.2f} m<extra></extra>' });
  } else {
    traces.push({ type: 'heatmap', x: xs, y: ys, z: decl, zmin: 0, zmax: 40, colorscale: ESCALA_DECL, name: 'Declividade',
      colorbar: { title: '|∇f| (%)', thickness: 12, tickvals: [0, 5, 15, 30, 40] },
      hovertemplate: 'x=%{x:.1f}  y=%{y:.1f}<br>declividade=%{z:.1f}%<extra></extra>' });
    traces.push({ type: 'contour', x: xs, y: ys, z, showscale: false, hoverinfo: 'skip',
      contours: { coloring: 'none', start: 90, end: 115, size: 1 }, line: { width: 0.5, color: 'rgba(0,0,0,0.4)' } });
  }

  traces.push({ type: 'scatter', mode: 'markers+text', name: 'Críticos',
    x: cache.criticos.map(p => p.x), y: cache.criticos.map(p => p.y),
    text: cache.criticos.map(p => p.tipo.split(' ')[0] === 'Ponto' ? 'Sela' : p.tipo.split(' ')[0]),
    textposition: 'top center', textfont: { size: 11, color: '#111' },
    marker: { size: 10, color: cache.criticos.map(p => CORES_TIPO[p.tipo]), line: { color: '#fff', width: 1.5 } },
    hoverinfo: 'skip' });

  const { x: px, y: py } = estado.P;
  const annotations = [];
  const shapes = [];

  if (estado.aba === 'ponto') {
    const c = caminhoDaAgua(px, py);
    if ($('mostrarAgua').checked) traces.push({ type: 'scatter', mode: 'lines', x: c.map(p => p[0]), y: c.map(p => p[1]),
      line: { color: '#1e88e5', width: 3 }, hoverinfo: 'skip', name: 'Água' });
    const [gx, gy] = gradiente(px, py), n = Math.hypot(gx, gy);
    if (n > 1e-6) annotations.push(seta(px, py, px + 12 * gx / n, py + 12 * gy / n, '#c0392b', '∇f'));
    const t = estado.theta * Math.PI / 180;
    annotations.push(seta(px, py, px + 10 * Math.cos(t), py + 10 * Math.sin(t), '#111', 'u'));
  }
  if (estado.aba === 'nivelamento' && cache.local) {
    const { x, y, L } = cache.local;
    shapes.push({ type: 'rect', x0: x - L / 2, x1: x + L / 2, y0: y - L / 2, y1: y + L / 2,
      line: { color: '#7e57c2', width: 2, dash: 'dot' } });
  }
  traces.push({ type: 'scatter', mode: 'markers', x: [px], y: [py], name: 'P',
    marker: { size: 11, color: '#111', symbol: 'diamond', line: { color: '#fff', width: 1.5 } }, hoverinfo: 'skip' });

  Plotly.react('grafico2d', traces, {
    margin: { l: 45, r: 10, t: 10, b: 40 }, showlegend: false, annotations, shapes, uirevision: 'fixo',
    xaxis: { title: 'x (m)', range: [-50, 50], constrain: 'domain' },
    yaxis: { title: 'y (m)', range: [-50, 50], scaleanchor: 'x' },
  }, { responsive: true, displaylogo: false });
}

function seta(x0, y0, x1, y1, cor, texto) {
  return { x: x1, y: y1, ax: x0, ay: y0, xref: 'x', yref: 'y', axref: 'x', ayref: 'y', showarrow: true,
    arrowhead: 2, arrowsize: 1.2, arrowwidth: 2.2, arrowcolor: cor, text: texto, font: { color: cor, size: 13 } };
}

/* ---------------- Painéis ---------------- */
function painelTerreno() {
  const { max, min } = cache.globais;
  $('info-imagem').innerHTML =
    `<b>Imagem de f em D:</b> [${fmt(min.z, 2)} ; ${fmt(max.z, 2)}] m<br>` +
    `Desnível total: <b>${fmt(max.z - min.z, 2)} m</b>`;
  $('base').value = terreno.base;
  $('tabela-feicoes').querySelector('tbody').innerHTML = terreno.feicoes.map((e, i) => `
    <tr><td>${e.nome}</td>
      ${['A', 'x0', 'y0', 's'].map(k => `<td><input type="number" data-i="${i}" data-k="${k}" value="${e[k]}"></td>`).join('')}
    </tr>`).join('');
}

function painelPonto() {
  const { x, y } = estado.P;
  $('px').value = fmt(x, 1).replace(',', '.'); $('py').value = fmt(y, 1).replace(',', '.');
  const T = planoTangente(x, y);
  const H = hessiana(x, y);
  const decl = Math.hypot(T.fx, T.fy);
  const ang = direcaoMaiorSubida(x, y);
  const dx = 2, dy = 1;
  const real = f(x + dx, y + dy), aprox = T.L(x + dx, y + dy);
  $('info-ponto').innerHTML = `
    <div class="grade">
      <span>f(P)</span><b>${fmt(T.z0)} m</b>
      <span>f<sub>x</sub>(P)</span><span>${fmt(T.fx, 4)} (${pct(T.fx)})</span>
      <span>f<sub>y</sub>(P)</span><span>${fmt(T.fy, 4)} (${pct(T.fy)})</span>
      <span>∇f(P)</span><span>(${fmt(T.fx, 4)}, ${fmt(T.fy, 4)})</span>
      <span>|∇f(P)|</span><b>${pct(decl)} — ${classeDeclividade(100 * decl)}</b>
      <span>Maior subida</span><span>θ = ${fmt(ang, 1)}° (sentido de ∇f)</span>
      <span>Hessiana</span><span>f<sub>xx</sub>=${fmt(H.fxx, 5)}, f<sub>xy</sub>=f<sub>yx</sub>=${fmt(H.fxy, 5)}, f<sub>yy</sub>=${fmt(H.fyy, 5)}</span>
    </div>
    <h3>Plano tangente (aproximação linear)</h3>
    <div class="destaque mat">z = ${fmt(T.z0)} ${sinal(T.fx)}${fmt(Math.abs(T.fx), 4)}${desloc('x', x)}
      ${sinal(T.fy)}${fmt(Math.abs(T.fy), 4)}${desloc('y', y)}</div>
    <p class="nota">Teste em P + (${dx}, ${dy}): f real = ${fmt(real)} m · L = ${fmt(aprox)} m · erro = ${fmt(Math.abs(real - aprox), 4)} m</p>`;

  const Du = derivadaDirecional(x, y, estado.theta);
  $('thetaVal').textContent = estado.theta;
  $('info-direcional').innerHTML =
    `<span class="mat">u = (cos ${estado.theta}°, sen ${estado.theta}°)</span><br>` +
    `D<sub>u</sub>f(P) = ∇f · u = <b>${fmt(Du, 4)}</b> → ${Du >= 0 ? 'sobe' : 'desce'} ${pct(Math.abs(Du))}<br>` +
    `<span class="nota">Maior crescimento: |∇f| = ${pct(decl)} em θ = ${fmt(ang, 1)}° (sentido de ∇f). ` +
    `Maior decrescimento: −|∇f| no sentido de −∇f (θ = ${fmt(ang + 180, 1)}°). ` +
    `Zero quando u forma 90° com ∇f (θ = ${fmt(ang + 90, 1)}°), pois cos 90° = 0.</span>` +
    `<br><b>Regra da cadeia</b> no caminho reto r(t) = P + t·u: x′(t) = cos θ, y′(t) = sen θ, ` +
    `dz/dt = f<sub>x</sub>·x′(t) + f<sub>y</sub>·y′(t) = ${fmt(Du, 4)} m por metro andado.`;

  const c = caminhoDaAgua(x, y);
  const fim = c[c.length - 1];
  $('info-agua').innerHTML = `Caminho da água: passos de 0,5 m sempre na direção −∇f (maior decrescimento). ` +
    `${c.length - 1} passos, termina em (${fmt(fim[0], 1)}, ${fmt(fim[1], 1)}) com cota ${fmt(fim[2], 2)} m ` +
    `(desceu ${fmt(c[0][2] - fim[2], 2)} m).`;
}

function sinal(v) { return v >= 0 ? '+ ' : '− '; }
function desloc(nome, v) { return Math.abs(v) < 0.05 ? nome : `(${nome} ${sinal(-v)}${fmt(Math.abs(v), 1)})`; }

function painelCriticos() {
  $('tabela-criticos').querySelector('tbody').innerHTML = cache.criticos.map(p => `
    <tr><td>(${fmt(p.x, 2)}, ${fmt(p.y, 2)})</td><td>${fmt(p.z, 2)}</td>
      <td>${p.D.toExponential(2).replace('.', ',')}</td><td>${fmt(p.fxx, 4)}</td>
      <td style="color:${CORES_TIPO[p.tipo]};font-weight:600">${p.tipo}</td></tr>`).join('');
  const { max, min } = cache.globais;
  $('info-globais').innerHTML =
    `<b>Máximo global:</b> f(${fmt(max.x, 2)}, ${fmt(max.y, 2)}) = ${fmt(max.z, 2)} m<br>` +
    `<b>Mínimo global:</b> f(${fmt(min.x, 2)}, ${fmt(min.y, 2)}) = ${fmt(min.z, 2)} m<br>` +
    `<span class="nota">Definição 13: comparamos f nesses pontos com f em todos os pontos do lote (malha de 0,25 m). ` +
    `O teste do Hessiano só diz se o ponto é extremo local.</span>`;
}

function painelNivelamento() {
  $('mVal').textContent = fmt(100 * estado.m, 1);
  const pl = plataformaAtual();
  const s = somatorios(cache.malha);
  let html = '';
  if (estado.plataforma === 'horizontal') {
    html = `<div class="destaque">E(c) = Σ(fₖ − c)² &nbsp;→&nbsp; E'(c) = −2Σ(fₖ − c) = 0<br>
      c = Σfₖ / N = ${fmt(s.Sf, 2)} / ${s.N} = <b>${fmt(pl.c)} m</b> (média das cotas)</div>`;
  } else if (estado.plataforma === 'livre') {
    html = `<div class="destaque">Pontos críticos de E (Σx = Σy = Σxy = 0 na malha):<br>
      ∂E/∂c = 0 → c = Σf / N = <b>${fmt(pl.c)}</b><br>
      ∂E/∂a = 0 → a = Σxf / Σx² = ${fmt(s.Sxf, 1)} / ${fmt(s.Sxx, 0)} = <b>${fmt(pl.a, 5)}</b><br>
      ∂E/∂b = 0 → b = Σyf / Σy² = ${fmt(s.Syf, 1)} / ${fmt(s.Syy, 0)} = <b>${fmt(pl.b, 5)}</b><br>
      Teste do Hessiano em E(a, b): E<sub>aa</sub> = 2Σx², E<sub>bb</sub> = 2Σy², E<sub>ab</sub> = 2Σxy = 0
      → |H| &gt; 0 e E<sub>aa</sub> &gt; 0: <b>mínimo</b>.<br>
      Inclinação = √(a² + b²) = <b>${pct(Math.hypot(pl.a, pl.b))}</b></div>`;
  } else {
    const [c1, c2] = pl.candidatos;
    html = `<div class="destaque">
      <b>Lagrange:</b> minimizar E(a, b) com g(a, b) = a² + b² = m² (m = ${pct(pl.m, 1)}).<br>
      ∇E = λ∇g: &nbsp;S·a − Σxf = λa, &nbsp; S·b − Σyf = λb &nbsp;(S = Σx² = ${fmt(pl.S, 0)})<br>
      ⇒ a = Σxf/(S − λ), &nbsp; b = Σyf/(S − λ)<br>
      Em g = m²: &nbsp;S − λ = ± √(Σxf² + Σyf²) / m = ± ${fmt(pl.R / pl.m, 0)}</div>
      <table class="tabela"><thead><tr><th>Candidato</th><th>λ</th><th>(a, b)</th><th>E</th></tr></thead><tbody>
      ${[c1, c2].map(k => `<tr class="${k === pl.candidatos.find(q => q.E === pl.E) ? 'sel' : ''}"><td>sinal ${k.sinal > 0 ? '+' : '−'}</td>
        <td>${fmt(k.lambda, 0)}</td><td>(${fmt(k.a, 5)}; ${fmt(k.b, 5)})</td><td>${fmt(k.E, 1)}</td></tr>`).join('')}
      </tbody></table>
      <div class="destaque">O menor E é o ótimo: <span class="mat">p(x, y) = ${fmt(pl.a, 5)}x + ${fmt(pl.b, 5)}y + ${fmt(pl.c, 3)}</span></div>`;
  }
  html += `<p class="nota">E = ${fmt(pl.E, 1)} · corte = ${fmt(pl.corte, 0)} m³ · aterro = ${fmt(pl.aterro, 0)} m³</p>`;
  $('info-nivelamento').innerHTML = html;

  const linhas = [
    ['horizontal', plataformaHorizontal(cache.malha)],
    ['livre', planoLivre(cache.malha)],
    ['restrita', planoComRestricao(cache.malha, estado.m)],
  ];
  $('tabela-comparacao').querySelector('tbody').innerHTML = linhas.map(([k, p]) => `
    <tr class="${k === estado.plataforma ? 'sel' : ''}"><td>${p.nome}</td><td>${pct(Math.hypot(p.a, p.b))}</td>
      <td>${fmt(p.E, 1)}</td><td>${fmt(p.corte, 0)}</td><td>${fmt(p.aterro, 0)}</td></tr>`).join('');

  const L = cache.local;
  $('info-local').innerHTML = `Janela ${L.L} m × ${L.L} m com menor declividade média |∇f|: centro em ` +
    `(${fmt(L.x, 1)}, ${fmt(L.y, 1)}), declividade média ${fmt(L.declMedia, 2)}% (retângulo tracejado no mapa).`;
}

/* ---------------- Eventos ---------------- */
function trocarAba(aba) {
  estado.aba = aba;
  document.querySelectorAll('.abas button').forEach(b => b.classList.toggle('ativo', b.dataset.aba === aba));
  document.querySelectorAll('.aba').forEach(d => d.classList.toggle('oculto', d.id !== 'aba-' + aba));
  desenhar3D(); desenhar2D();
}

function definirPonto(x, y) {
  estado.P = { x: Math.max(-50, Math.min(50, x)), y: Math.max(-50, Math.min(50, y)) };
  painelPonto();
  if (estado.aba !== 'ponto') trocarAba('ponto'); else { desenhar3D(); desenhar2D(); }
}

function ligarEventos() {
  document.querySelectorAll('.abas button').forEach(b => b.onclick = () => trocarAba(b.dataset.aba));
  document.querySelectorAll('[data-mapa]').forEach(b => b.onclick = () => {
    estado.mapa = b.dataset.mapa;
    document.querySelectorAll('[data-mapa]').forEach(o => o.classList.toggle('ativo', o === b));
    desenhar2D();
  });
  document.querySelectorAll('[data-plat]').forEach(b => b.onclick = () => {
    estado.plataforma = b.dataset.plat;
    document.querySelectorAll('[data-plat]').forEach(o => o.classList.toggle('ativo', o === b));
    painelNivelamento(); desenhar3D();
  });
  $('mMax').oninput = e => { estado.m = e.target.value / 100; painelNivelamento(); desenhar3D(); };
  $('theta').oninput = e => { estado.theta = +e.target.value; painelPonto(); desenhar2D(); };
  $('irPonto').onclick = () => definirPonto(+$('px').value, +$('py').value);
  $('mostrarTangente').onchange = desenhar3D;
  $('mostrarAgua').onchange = () => { desenhar3D(); desenhar2D(); };

  $('grafico2d').on('plotly_click', ev => {
    const p = ev.points && ev.points[0];
    if (p && typeof p.x === 'number') definirPonto(p.x, p.y);
  });

  $('aplicar').onclick = () => {
    terreno.base = +$('base').value;
    document.querySelectorAll('#tabela-feicoes input').forEach(inp => {
      terreno.feicoes[+inp.dataset.i][inp.dataset.k] = +inp.value;
    });
    terreno.feicoes.forEach(e => { if (e.s <= 0) e.s = 1; });
    recalcular();
  };
  $('restaurar').onclick = () => { terreno = clonarTerreno(TERRENO_PADRAO); recalcular(); };
  $('aleatorio').onclick = () => {
    const r = (a, b) => Math.round(a + Math.random() * (b - a));
    terreno.feicoes = [
      { nome: 'Morro 1', A: r(4, 9), x0: r(-35, 35), y0: r(-35, 35), s: r(200, 500) },
      { nome: 'Depressão', A: -r(3, 7), x0: r(-35, 35), y0: r(-35, 35), s: r(200, 400) },
      { nome: 'Morro 2', A: r(2, 6), x0: r(-35, 35), y0: r(-35, 35), s: r(150, 350) },
    ];
    recalcular();
  };
}

/* ---------------- Início ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof Plotly === 'undefined') {
    document.querySelector('main').innerHTML =
      '<p style="padding:24px">Não foi possível carregar a biblioteca de gráficos (Plotly). Verifique a conexão com a internet.</p>';
    return;
  }
  recalcular();
  ligarEventos();
});
