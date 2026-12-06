// Tela única: muda a altura h da plataforma e vê quanto tirar e colocar.

const fmt = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const ponto = p => '(' + fmt(p.x) + ', ' + fmt(p.y) + ')';

const EXT = extremosGlobais();
const PC = pontoCritico();
const LAG = candidatosLagrange();
const H_EQ = alturaEquilibrio();
const ALVOS = { max: EXT.maximo.z, eq: H_EQ, min: EXT.minimo.z };

const SUP = amostrarSuperficie(2);

// Para o 3D: grade em círculos (raio r, ângulo t), assim a borda fica redonda
const POLAR = (function () {
  const X = [], Y = [], Z = [];
  for (let i = 0; i <= 25; i++) {
    const r = (i / 25) * RAIO, lx = [], ly = [], lz = [];
    for (let j = 0; j <= 72; j++) {
      const t = (j / 72) * 2 * Math.PI, x = r * Math.cos(t), y = r * Math.sin(t);
      lx.push(x); ly.push(y); lz.push(f(x, y));
    }
    X.push(lx); Y.push(ly); Z.push(lz);
  }
  return { X, Y, Z };
})();
const CORES_DIF = [[0, '#2f6fa6'], [0.5, '#f7f5ef'], [1, '#9a5b2e']];

// Contorno da área (círculo) e pontos especiais
const ang = Array.from({ length: 121 }, (_, i) => (i / 120) * 2 * Math.PI);
const CIRC = { x: ang.map(a => RAIO * Math.cos(a)), y: ang.map(a => RAIO * Math.sin(a)) };
const PONTOS = [
  { p: EXT.maximo, nome: 'Mais alto', cor: '#8a5a32' },
  { p: EXT.minimo, nome: 'Mais baixo', cor: '#3f6fa6' },
];

function grafico3D(h) {
  const dif = POLAR.Z.map(l => l.map(z => z - h));
  const plano = POLAR.Z.map(l => l.map(() => h));
  const dados = [
    { type: 'surface', x: POLAR.X, y: POLAR.Y, z: POLAR.Z, surfacecolor: dif, colorscale: CORES_DIF, cmin: -12, cmax: 12,
      showscale: false, hovertemplate: 'z=%{z:.2f} m<extra></extra>' },
    { type: 'surface', x: POLAR.X, y: POLAR.Y, z: plano, opacity: 0.45, showscale: false,
      colorscale: [[0, '#2f6b4f'], [1, '#2f6b4f']], hovertemplate: 'plataforma h=%{z:.2f} m<extra></extra>' },
    ...PONTOS.map(({ p, nome, cor }) => ({
      type: 'scatter3d', mode: 'markers+text', x: [p.x], y: [p.y], z: [p.z + 0.4], text: [nome + ' ' + fmt(p.z, 2) + ' m'],
      textposition: 'top center', marker: { size: 6, color: cor }, textfont: { size: 14, color: cor }, hoverinfo: 'skip' })),
  ];
  const layout = {
    margin: { l: 0, r: 0, t: 0, b: 0 }, showlegend: false, paper_bgcolor: 'rgba(0,0,0,0)',
    scene: { xaxis: { title: 'x (m)' }, yaxis: { title: 'y (m)' }, zaxis: { title: 'z (m)', range: [86, 104] },
             aspectmode: 'manual', aspectratio: { x: 1, y: 1, z: 0.5 }, camera: { eye: { x: -1.2, y: -1.5, z: 1.35 } } },
    uirevision: 'fixo',
  };
  Plotly.react('g3d', dados, layout, { displaylogo: false, responsive: true });
}

function graficoMapa(h) {
  const dif = SUP.z.map(l => l.map(z => (z === null ? null : z - h)));
  const lim = 12;
  const dados = [
    { type: 'heatmap', x: SUP.xs, y: SUP.ys, z: dif, zmin: -lim, zmax: lim, zsmooth: 'best',
      colorscale: CORES_DIF,
      colorbar: { title: { text: 'f − h (m)', side: 'right' }, len: 0.8, thickness: 14 },
      hovertemplate: 'x=%{x} y=%{y}<br>f − h = %{z:.2f} m<extra></extra>' },
    { type: 'contour', x: SUP.xs, y: SUP.ys, z: SUP.z, showscale: false, hoverinfo: 'skip',
      contours: { coloring: 'none', start: 90, end: 101, size: 1 }, line: { color: 'rgba(0,0,0,.18)', width: 1 } },
    { type: 'contour', x: SUP.xs, y: SUP.ys, z: SUP.z, showscale: false, hoverinfo: 'skip',
      contours: { coloring: 'none', start: h, end: h, size: 1 }, line: { color: '#2f6b4f', width: 3 } },
    { type: 'scatter', mode: 'lines', x: CIRC.x, y: CIRC.y, line: { color: '#23262b', width: 2 }, hoverinfo: 'skip' },
    ...PONTOS.map(({ p, nome, cor }) => ({
      type: 'scatter', mode: 'markers+text', x: [p.x], y: [p.y], text: [nome + ' ' + ponto(p)],
      textposition: p.y > 0 ? 'top center' : 'bottom center', marker: { size: 11, color: cor, line: { color: '#fff', width: 2 } },
      textfont: { size: 13, color: cor }, hoverinfo: 'skip' })),
  ];
  const layout = {
    margin: { l: 50, r: 10, t: 10, b: 45 }, showlegend: false, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
    xaxis: { title: 'x (m)', range: [-55, 55], zeroline: false }, yaxis: { title: 'y (m)', range: [-58, 58], scaleanchor: 'x', zeroline: false },
    annotations: [{ x: 0, y: -56, text: 'linha verde: onde o terreno já está na altura h', showarrow: false, font: { size: 12, color: '#2f6b4f' } }],
  };
  Plotly.react('gmapa', dados, layout, { displaylogo: false, responsive: true });
}

function atualizarNumeros(h) {
  const v = volumes(h);
  document.getElementById('hValor').textContent = fmt(h, 2);
  document.getElementById('vCorte').textContent = fmt(v.corte) + ' m³';
  document.getElementById('vAterro').textContent = fmt(v.aterro) + ' m³';
  const s = document.getElementById('saldo');
  if (Math.abs(v.saldo) < 50) {
    s.innerHTML = '<b>Equilibrado:</b> a terra que sai dá exatamente para cobrir os buracos. Não precisa comprar nem levar terra embora.';
  } else if (v.saldo > 0) {
    s.innerHTML = '<b>Sobram ' + fmt(v.saldo) + ' m³</b> de terra: é preciso levar para fora (bota-fora).';
  } else {
    s.innerHTML = '<b>Faltam ' + fmt(-v.saldo) + ' m³</b> de terra: é preciso trazer de fora (empréstimo).';
  }
  if (h >= EXT.maximo.z - 1e-9) s.innerHTML += '<br>Acima do ponto mais alto: <b>só colocar</b> terra.';
  if (h <= EXT.minimo.z + 1e-9) s.innerHTML += '<br>Abaixo do ponto mais baixo: <b>só tirar</b> terra.';
  document.querySelectorAll('.botoes button').forEach(b => {
    b.classList.toggle('ativo', Math.abs(ALVOS[b.dataset.alvo] - h) < 0.01);
  });
}

let pendente = null;
function definirAltura(h) {
  atualizarNumeros(h);
  if (pendente) cancelAnimationFrame(pendente);
  pendente = requestAnimationFrame(() => { grafico3D(h); graficoMapa(h); pendente = null; });
}

function explicacao() {
  const [l1, l2] = LAG;
  return `
  <h3>1. Ponto crítico (dentro da área)</h3>
  <p class="conta">f<sub>x</sub> = 0,06 − 0,004x = 0 → x = 15<br>f<sub>y</sub> = 0,08 − 0,004y = 0 → y = 20<br>f(15, 20) = ${fmt(PC.z, 2)} m</p>
  <p>Teste do Hessiano: f<sub>xx</sub> = f<sub>yy</sub> = −0,004, f<sub>xy</sub> = 0.<br>
  D = (−0,004)(−0,004) − 0² = 0,000016 &gt; 0 e f<sub>xx</sub> &lt; 0 → <b>máximo</b>.</p>
  <h3>2. Lagrange (na borda x² + y² = 2500)</h3>
  <p class="conta">∇f = λ∇g:<br>0,06 − 0,004x = 2λx<br>0,08 − 0,004y = 2λy<br>→ 0,06/x = 0,08/y → y = 4x/3<br>x² + (4x/3)² = 2500 → x = ±30</p>
  <table class="tabela"><tr><th>Ponto</th><th>λ</th><th>f (m)</th></tr>
  <tr><td>(30, 40)</td><td>${fmt(l1.lambda, 3)}</td><td>${fmt(l1.z, 2)}</td></tr>
  <tr><td>(−30, −40)</td><td>${fmt(l2.lambda, 3)}</td><td>${fmt(l2.z, 2)}</td></tr></table>
  <h3>3. Comparando os candidatos</h3>
  <table class="tabela"><tr><th>Ponto</th><th>De onde veio</th><th>f (m)</th></tr>
  ${EXT.todos.map(p => `<tr><td>${ponto(p)}</td><td>${p.origem}</td><td>${fmt(p.z, 2)}</td></tr>`).join('')}</table>
  <p>Maior: <b>${fmt(EXT.maximo.z, 2)} m</b> (máximo global). Menor: <b>${fmt(EXT.minimo.z, 2)} m</b> (mínimo global).
  A plataforma faz sentido entre esses dois valores.</p>
  <h3>4. Volume</h3>
  <p>Dividimos a área em quadradinhos de 0,5 m × 0,5 m (ΔA = 0,25 m²) e somamos:</p>
  <p class="conta">Tirar = Σ (f − h)·ΔA &nbsp;onde f &gt; h<br>Colocar = Σ (h − f)·ΔA &nbsp;onde f &lt; h</p>
  <p>Tirar = colocar quando h é a <b>média</b> das alturas: ${fmt(H_EQ, 2)} m.</p>`;
}

// Início
document.getElementById('bMax').textContent = fmt(ALVOS.max, 2) + ' m';
document.getElementById('bEq').textContent = fmt(ALVOS.eq, 2) + ' m';
document.getElementById('bMin').textContent = fmt(ALVOS.min, 2) + ' m';
document.getElementById('explicacao').innerHTML = explicacao();

const slider = document.getElementById('hSlider');
slider.addEventListener('input', () => definirAltura(parseFloat(slider.value)));
document.querySelectorAll('.botoes button').forEach(b => b.addEventListener('click', () => {
  const h = ALVOS[b.dataset.alvo];
  slider.value = h;
  definirAltura(h);
}));
definirAltura(H_EQ);
