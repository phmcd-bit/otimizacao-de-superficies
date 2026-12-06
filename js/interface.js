/* =============================================================
   MÓDULO 4 — INTERFACE EM MODO GUIADO
   Cada passo mostra um gráfico e um texto curto, na mesma ordem dos slides.
   ============================================================= */

const fmt = (v, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = v => Math.round(v).toLocaleString('pt-BR');
const pt = (x, y, d = 0) => `(${fmt(x, d)}; ${fmt(y, d)})`;

const AMOSTRA = amostrarSuperficie(1);
const P = { x: 0, y: 0 };            // ponto usado nos exemplos (igual aos slides)
let livre = { x: 10, y: -20 };        // ponto escolhido no passo "Explore"
let theta = 0;                        // ângulo da derivada direcional
let passoAtual = 0;

const COR = { morro: '#2f6b4f', depressao: '#2563a8', sela: '#b5532d', ponto: '#1c2420', agua: '#2563a8', estrada: '#6b4f2f' };
const ESCALA = [[0, '#3f6fa6'], [0.25, '#9cc3a5'], [0.5, '#e8e2c2'], [0.75, '#c9a36b'], [1, '#8a5a32']];

/* ---------------- gráficos base ---------------- */
function superficie3D() {
  return {
    type: 'surface', x: AMOSTRA.xs, y: AMOSTRA.ys, z: AMOSTRA.z, colorscale: ESCALA, cmin: 92, cmax: 108,
    showscale: true, colorbar: { title: 'z (m)', len: 0.6 },
    contours: { z: { show: true, start: 92, end: 108, size: 2, color: 'rgba(0,0,0,.25)' } },
    hovertemplate: 'x=%{x} m<br>y=%{y} m<br>z=%{z:.2f} m<extra></extra>',
  };
}
function mapa() {
  return {
    type: 'contour', x: AMOSTRA.xs, y: AMOSTRA.ys, z: AMOSTRA.z, colorscale: ESCALA, zmin: 92, zmax: 108,
    contours: { start: 92, end: 108, size: 1, showlabels: true, labelfont: { size: 11, color: '#333' } },
    line: { width: 0.6, color: 'rgba(0,0,0,.35)' }, colorbar: { title: 'z (m)', len: 0.7 },
    hovertemplate: 'x=%{x} m<br>y=%{y} m<br>z=%{z:.2f} m<extra></extra>',
  };
}
function marcador(x, y, texto, cor = COR.ponto, simbolo = 'circle', pos = 'top right') {
  return { type: 'scatter', mode: 'markers+text', x: [x], y: [y], text: [texto], textposition: pos,
    marker: { size: 13, color: cor, symbol: simbolo, line: { color: '#fff', width: 2 } },
    textfont: { size: 14, color: '#1c2420' }, hoverinfo: 'skip', showlegend: false };
}
function linha(xs, ys, cor, largura = 4, tracejado = 'solid', nome = '') {
  return { type: 'scatter', mode: 'lines', x: xs, y: ys, line: { color: cor, width: largura, dash: tracejado },
    name: nome, showlegend: !!nome, hoverinfo: 'skip' };
}
function seta(x0, y0, x1, y1, cor, texto = '') {
  return { x: x1, y: y1, ax: x0, ay: y0, xref: 'x', yref: 'y', axref: 'x', ayref: 'y', text: texto,
    showarrow: true, arrowhead: 3, arrowsize: 1.2, arrowwidth: 3, arrowcolor: cor, font: { size: 14, color: cor } };
}

const LAYOUT_MAPA = () => ({
  margin: { l: 50, r: 10, t: 10, b: 45 }, xaxis: { title: 'x (m)', range: [-41, 41], constrain: 'domain' },
  yaxis: { title: 'y (m)', range: [-41, 41], scaleanchor: 'x' }, legend: { x: 0, y: 1.08, orientation: 'h' },
  paper_bgcolor: 'rgba(0,0,0,0)', annotations: [],
});
const LAYOUT_3D = () => ({
  margin: { l: 0, r: 0, t: 0, b: 0 }, paper_bgcolor: 'rgba(0,0,0,0)',
  scene: { xaxis: { title: 'x (m)' }, yaxis: { title: 'y (m)' }, zaxis: { title: 'z (m)', range: [88, 112] },
    aspectmode: 'manual', aspectratio: { x: 1, y: 1, z: 0.45 }, camera: { eye: { x: 1.7, y: -1.5, z: 0.8 } } },
});

function desenhar(traces, layout) {
  Plotly.react('grafico', traces, layout, { responsive: true, displaylogo: false });
}

/* ---------------- os passos ---------------- */
const PASSOS = [
  {
    parte: 'Modelagem', titulo: 'O terreno como função',
    grafico() { desenhar([superficie3D()], LAYOUT_3D()); },
    html: () => `
      <p>Cada ponto (x, y) do lote tem uma altura <b>z = f(x, y)</b>, em metros.</p>
      <div class="conta">f(x, y) = 100 + 2·h(u) + 2·h(v)<br>h(t) = 3t − t³, &nbsp; u = x/25, &nbsp; v = y/25</div>
      <p><b>Domínio:</b> o lote, [−40, 40] × [−40, 40] (80 m × 80 m).</p>
      <p><b>Imagem:</b> [92, 108] m. O terreno tem um morro, uma depressão e duas “selas”.</p>
      <p class="nota">Gire o gráfico com o mouse.</p>`,
  },
  {
    parte: 'Modelagem', titulo: 'Curvas de nível e continuidade',
    grafico() { desenhar([mapa()], LAYOUT_MAPA()); },
    html: () => `
      <p><b>Curva de nível:</b> todos os pontos com a mesma altura, f(x, y) = k. É o mapa topográfico.</p>
      <p>Curvas juntas → terreno íngreme. Curvas afastadas → terreno plano.</p>
      <div class="conta">f é um polinômio, então é contínua:<br>lim f(x, y) = f(a, b) quando (x, y) → (a, b)</div>
      <p class="nota">Na prática: o terreno não tem degraus nem saltos.</p>`,
  },
  {
    parte: 'Modelagem', titulo: 'Derivadas parciais',
    grafico() { desenhar([mapa(), marcador(P.x, P.y, 'P = (0, 0)')], LAYOUT_MAPA()); },
    html: () => `
      <p>Derivamos pela regra da cadeia, com du/dx = 1/25:</p>
      <div class="conta">f<sub>x</sub> = 2·(3 − 3u²)·(1/25) = (6/25)(1 − u²)<br>f<sub>y</sub> = (6/25)(1 − v²)</div>
      <div class="resultado">Em P = (0, 0): f<sub>x</sub> = f<sub>y</sub> = 6/25 = <b>0,24</b>.<br>
        Andando 1 m no sentido de x, o terreno sobe <b>24 cm</b>.</div>
      <p><b>2ª ordem:</b> f<sub>xx</sub> = −12u/625, f<sub>yy</sub> = −12v/625, f<sub>xy</sub> = f<sub>yx</sub> = 0 (Clairaut-Schwarz).</p>`,
  },
  {
    parte: 'Modelagem', titulo: 'Gradiente e derivada direcional',
    grafico() {
      const t = theta * Math.PI / 180;
      const lay = LAYOUT_MAPA();
      lay.annotations = [
        seta(0, 0, 14, 14, COR.morro, '∇f'),
        seta(0, 0, 16 * Math.cos(t), 16 * Math.sin(t), COR.sela, 'u'),
      ];
      desenhar([mapa(), marcador(0, 0, '', COR.ponto)], lay);
    },
    html: () => `
      <div class="conta">∇f(0, 0) = (0,24; 0,24) &nbsp; · &nbsp; |∇f| = 0,24·√2 = 0,339</div>
      <p><b>Declividade</b> = |∇f| × 100% = <b>33,9%</b>, na direção de 45°. (Lei 6.766/79: a partir de 30% há restrições para lotear.)</p>
      <div class="conta">D<sub>u</sub>f = ∇f · u = 0,24·(cos θ + sen θ)</div>
      <div class="controle">θ <input type="range" id="theta" min="0" max="359" value="${theta}"> <b id="thetaVal"></b></div>
      <div class="resultado" id="dirRes"></div>
      <p class="nota">Maior subida: θ = 45° (sentido de ∇f). Maior descida: θ = 225° (−∇f). Zero: θ = 135°, a 90° de ∇f.</p>`,
    depois() {
      const atualizar = () => {
        const d = derivadaDirecional(P.x, P.y, theta);
        const sentido = Math.abs(d) < 0.005 ? 'nem sobe nem desce' : d > 0 ? `sobe ${fmt(100 * d, 1)}%` : `desce ${fmt(-100 * d, 1)}%`;
        document.getElementById('thetaVal').textContent = `${theta}°`;
        document.getElementById('dirRes').innerHTML = `D<sub>u</sub>f = <b>${fmt(d, 3)}</b> → ${sentido}`;
      };
      atualizar();
      document.getElementById('theta').addEventListener('input', e => { theta = +e.target.value; atualizar(); PASSOS[passoAtual].grafico(); });
    },
  },
  {
    parte: 'Modelagem', titulo: 'Plano tangente',
    grafico() {
      const tp = planoTangente(P.x, P.y);
      const xs = [-12, 12], z = xs.map(y => xs.map(x => tp.L(x, y)));
      desenhar([superficie3D(),
        { type: 'surface', x: xs, y: xs, z, opacity: 0.85, showscale: false, colorscale: [[0, '#2563a8'], [1, '#2563a8']], hoverinfo: 'skip' },
        { type: 'scatter3d', mode: 'markers', x: [0], y: [0], z: [100], marker: { size: 6, color: '#1c2420' }, hoverinfo: 'skip', showlegend: false }],
      LAYOUT_3D());
    },
    html: () => `
      <p>Perto de P = (0, 0), o terreno quase coincide com um plano (em azul no gráfico).</p>
      <div class="conta">z = f(0, 0) + f<sub>x</sub>·(x − 0) + f<sub>y</sub>·(y − 0)<br>z = 100 + 0,24x + 0,24y</div>
      <p>As derivadas parciais são contínuas, então f é <b>diferenciável</b> (Teorema 5).</p>
      <div class="resultado">Teste em (2, 1): plano dá <b>100,720 m</b>; terreno real dá <b>100,719 m</b>. Erro ≈ 1 mm.</div>`,
  },
  {
    parte: 'Modelagem', titulo: 'Regra da cadeia e caminho da água',
    grafico() {
      const agua = caminhoDaAgua(P.x, P.y);
      desenhar([mapa(),
        linha([-40, 40], [-40, 40], COR.ponto, 2, 'dot', 'caminho r(t) = (t, t)'),
        linha(agua.map(p => p[0]), agua.map(p => p[1]), COR.agua, 5, 'solid', 'água'),
        marcador(0, 0, 'P'), marcador(25, 25, 't = 25 (topo)', COR.morro, 'triangle-up'),
        marcador(-25, -25, 'água para aqui', COR.depressao, 'triangle-down', 'bottom right')], LAYOUT_MAPA());
    },
    html: () => `
      <p>Andando pela reta r(t) = (t, t), a altura é z(t) = f(t, t). Regra da cadeia (Caso I):</p>
      <div class="conta">dz/dt = f<sub>x</sub>·dx/dt + f<sub>y</sub>·dy/dt = f<sub>x</sub> + f<sub>y</sub><br>dz/dt = (12/25)(1 − t²/625)</div>
      <div class="resultado">t = 0: dz/dt = 0,48 → está subindo.<br>t = 25: dz/dt = 0 → chegou ao topo do morro.</div>
      <p><b>Água da chuva:</b> segue a direção de maior descida, −∇f. Saindo de P, desce pela diagonal até a depressão em (−25, −25): de 100 m para 92 m.</p>`,
  },
  {
    parte: 'Modelagem', titulo: 'Pontos críticos',
    grafico() {
      const tr = [mapa()];
      for (const p of pontosCriticos()) {
        const cor = p.tipo.startsWith('Máx') ? COR.morro : p.tipo.startsWith('Mín') ? COR.depressao : COR.sela;
        const sim = p.tipo.startsWith('Máx') ? 'triangle-up' : p.tipo.startsWith('Mín') ? 'triangle-down' : 'x';
        tr.push(marcador(p.x, p.y, `${fmt(p.z, 0)} m`, cor, sim));
      }
      desenhar(tr, LAYOUT_MAPA());
    },
    html: () => `
      <div class="conta">f<sub>x</sub> = 0 → 1 − u² = 0 → x = ±25<br>f<sub>y</sub> = 0 → 1 − v² = 0 → y = ±25</div>
      <p>Teste do Hessiano: |Hf| = f<sub>xx</sub>·f<sub>yy</sub> − (f<sub>xy</sub>)² = 144uv/625²</p>
      <table class="tabela"><tr><th>Ponto</th><th>z</th><th>|Hf|</th><th>f<sub>xx</sub></th><th>Tipo</th></tr>
      ${pontosCriticos().map(p => `<tr><td>${pt(p.x, p.y)}</td><td>${fmt(p.z, 0)}</td><td>${p.H > 0 ? '+' : '−'}</td><td>${p.fxx > 0 ? '+' : '−'}</td><td>${p.tipo}</td></tr>`).join('')}
      </table>
      <p class="nota">Global (Definição 13): no lote, h(t) fica entre −2 e 2, então 92 ≤ f ≤ 108. O morro é o máximo global e a depressão, o mínimo global.</p>`,
  },
  {
    parte: 'Otimização', titulo: 'Três possibilidades de otimização',
    grafico() {
      const pl = plataformaHorizontal();
      const xs = [-40, 40];
      desenhar([superficie3D(), { type: 'surface', x: xs, y: xs, z: [[pl.c, pl.c], [pl.c, pl.c]], opacity: 0.7,
        showscale: false, colorscale: [[0, '#7b4fa0'], [1, '#7b4fa0']], hoverinfo: 'skip' }], LAYOUT_3D());
    },
    html: () => {
      const pl = plataformaHorizontal();
      return `
      <p><b>1. Plataforma horizontal</b> (roxo no gráfico): E(c) = Σ(f<sub>k</sub> − c)²; E′(c) = 0 dá c = média = <b>${fmt(pl.c, 0)} m</b>. Corte = aterro = ${fmtInt(pl.corte)} m³.</p>
      <p><b>2. Onde construir:</b> nos pontos críticos o terreno é plano (∇f = 0). O topo do morro é o melhor: a água escorre para fora. Na depressão a água acumula.</p>
      <p><b>3. Estrada de acesso</b> (detalhada): o ponto mais alto e o mais baixo da estrada, com Lagrange.</p>`;
    },
  },
  {
    parte: 'Otimização', titulo: 'Lagrange: a estrada de acesso',
    grafico() {
      const r = lagrangeEstrada();
      desenhar([mapa(), linha([ESTRADA.xIni, ESTRADA.xFim], [ESTRADA.xIni + ESTRADA.k, ESTRADA.xFim + ESTRADA.k], COR.estrada, 7, 'solid', 'estrada y = x + 30'),
        marcador(r.max.x, r.max.y, `mais alto: ${fmt(r.max.z)} m`, COR.morro, 'triangle-up', 'middle right'),
        marcador(r.min.x, r.min.y, `mais baixo: ${fmt(r.min.z)} m`, COR.depressao, 'triangle-down', 'bottom right')], LAYOUT_MAPA());
    },
    html: () => {
      const r = lagrangeEstrada();
      const linhas = [...r.candidatos, ...r.pontas].map(p => `<tr class="${p === r.max || p === r.min ? 'sel' : ''}"><td>${pt(p.x, p.y)}</td><td>${p.tipo}</td><td>${fmt(p.z)}</td></tr>`).join('');
      return `
      <p>Máximo e mínimo de f sobre a estrada <b>g(x, y) = y − x = 30</b>.</p>
      <div class="conta">∇f = λ∇g, &nbsp; ∇g = (−1, 1):<br>
        (6/25)(1 − u²) = −λ &nbsp; e &nbsp; (6/25)(1 − v²) = λ<br>
        Somando: u² + v² = 2. &nbsp; Na estrada: v = u + 1,2<br>
        u² + 1,2u − 0,28 = 0 → u = 0,2 ou u = −1,4</div>
      <table class="tabela"><tr><th>Ponto</th><th>Origem</th><th>z (m)</th></tr>${linhas}</table>
      <div class="resultado">Mais alto: <b>(5, 35)</b>, 104,10 m (λ = −0,2304) → caixa d'água.<br>
        Mais baixo: <b>(−35, −5)</b>, 95,90 m (λ = 0,2304) → bueiro de drenagem.</div>`;
    },
  },
  {
    parte: 'Demonstração', titulo: 'Explore: clique no mapa',
    grafico() {
      const agua = caminhoDaAgua(livre.x, livre.y);
      const [gx, gy] = gradiente(livre.x, livre.y);
      const n = Math.hypot(gx, gy);
      const lay = LAYOUT_MAPA();
      if (n > 1e-3) lay.annotations = [seta(livre.x, livre.y, livre.x + 12 * gx / n, livre.y + 12 * gy / n, COR.morro, '∇f')];
      desenhar([mapa(), linha(agua.map(p => p[0]), agua.map(p => p[1]), COR.agua, 5, 'solid', 'água'), marcador(livre.x, livre.y, 'P')], lay);
    },
    html: () => {
      const [gx, gy] = gradiente(livre.x, livre.y);
      const agua = caminhoDaAgua(livre.x, livre.y);
      const fim = agua[agua.length - 1];
      return `
      <p>Clique em qualquer ponto do mapa.</p>
      <table class="tabela">
        <tr><td>Ponto P</td><td><b>${pt(livre.x, livre.y, 1)}</b></td></tr>
        <tr><td>Altura f(P)</td><td><b>${fmt(f(livre.x, livre.y))} m</b></td></tr>
        <tr><td>f<sub>x</sub>, f<sub>y</sub></td><td>${fmt(gx, 3)}; ${fmt(gy, 3)}</td></tr>
        <tr><td>Declividade |∇f|</td><td><b>${fmt(100 * Math.hypot(gx, gy), 1)}%</b></td></tr>
        <tr><td>Água para em</td><td>${pt(fim[0], fim[1], 1)}, ${fmt(f(fim[0], fim[1]))} m</td></tr>
      </table>`;
    },
  },
];

/* ---------------- navegação ---------------- */
function mostrar(i) {
  passoAtual = Math.max(0, Math.min(PASSOS.length - 1, i));
  const p = PASSOS[passoAtual];
  document.getElementById('parte').textContent = p.parte;
  document.getElementById('contador').textContent = `${passoAtual + 1} / ${PASSOS.length}`;
  document.getElementById('titulo').textContent = p.titulo;
  document.getElementById('conteudo').innerHTML = p.html();
  document.getElementById('anterior').disabled = passoAtual === 0;
  document.getElementById('proximo').disabled = passoAtual === PASSOS.length - 1;
  document.querySelectorAll('#bolinhas span').forEach((s, k) => s.classList.toggle('ativo', k === passoAtual));
  p.grafico();
  if (p.depois) p.depois();
}

function iniciar() {
  const b = document.getElementById('bolinhas');
  PASSOS.forEach((p, k) => {
    const s = document.createElement('span');
    s.title = p.titulo;
    s.addEventListener('click', () => mostrar(k));
    b.appendChild(s);
  });
  document.getElementById('anterior').addEventListener('click', () => mostrar(passoAtual - 1));
  document.getElementById('proximo').addEventListener('click', () => mostrar(passoAtual + 1));
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') mostrar(passoAtual + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') mostrar(passoAtual - 1);
  });
  mostrar(0);
  document.getElementById('grafico').on('plotly_click', ev => {
    if (passoAtual !== PASSOS.length - 1 || !ev.points.length) return;
    livre = { x: ev.points[0].x, y: ev.points[0].y };
    mostrar(passoAtual);
  });
}

iniciar();
