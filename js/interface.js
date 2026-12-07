// Tela única: digita o terreno, muda a altura h da plataforma e vê quanto tirar e colocar.

// Números no formato brasileiro (vírgula decimal, sinal de menos de verdade)
const fmt = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const num = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 6 }).replace('-', '−');   // coeficientes
const coord = v => fmt(v, Number.isInteger(Math.round(v * 1e6) / 1e6) ? 0 : 2);
const ponto = p => '(' + coord(p.x) + ', ' + coord(p.y) + ')';
const lerNumero = t => Number(String(t).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.'));
const termo = (v, txt) => ((v = v + 0) < 0 ? ' − ' + num(-v) : ' + ' + num(v)) + txt;

const CORES_DIF = [[0, '#2f6fa6'], [0.5, '#f7f5ef'], [1, '#9a5b2e']];
const ang = Array.from({ length: 121 }, (_, i) => (i / 120) * 2 * Math.PI);

let EXT, PC, LAG, H_EQ, ALVOS, SUP, POLAR, CIRC, PONTOS, DELTA;

// Recalcula tudo para os números atuais de P
function recalcular() {
  prepararCelulas();
  EXT = extremosGlobais();
  PC = pontoCritico();
  LAG = candidatosLagrange();
  H_EQ = alturaEquilibrio();
  ALVOS = { max: EXT.maximo.z, eq: H_EQ, min: EXT.minimo.z };
  DELTA = Math.max(EXT.maximo.z - EXT.minimo.z, 0.5);

  SUP = amostrarSuperficie(P.R / 25);
  POLAR = { X: [], Y: [], Z: [] };
  for (let i = 0; i <= 25; i++) {
    const r = (i / 25) * P.R, lx = [], ly = [], lz = [];
    for (let j = 0; j <= 72; j++) {
      const t = (j / 72) * 2 * Math.PI, x = r * Math.cos(t), y = r * Math.sin(t);
      lx.push(x); ly.push(y); lz.push(f(x, y));
    }
    POLAR.X.push(lx); POLAR.Y.push(ly); POLAR.Z.push(lz);
  }
  CIRC = { x: ang.map(a => P.R * Math.cos(a)), y: ang.map(a => P.R * Math.sin(a)) };
  PONTOS = [
    { p: EXT.maximo, nome: 'Mais alto', cor: '#8a5a32' },
    { p: EXT.minimo, nome: 'Mais baixo', cor: '#3f6fa6' },
  ];

  // Barra da altura: um pouco abaixo do mínimo até um pouco acima do máximo
  const s = document.getElementById('hSlider');
  s.min = EXT.minimo.z - 0.15 * DELTA;
  s.max = EXT.maximo.z + 0.15 * DELTA;
  s.step = DELTA / 400;

  document.getElementById('funcao').innerHTML =
    'f(x, y) = ' + num(P.c) + termo(P.a, 'x') + termo(P.b, 'y') + termo(-P.k, '(x² + y²)') +
    ' &nbsp;·&nbsp; área: x² + y² ≤ ' + num(P.R) + '²';
  document.getElementById('bMax').textContent = fmt(ALVOS.max, 2) + ' m';
  document.getElementById('bEq').textContent = fmt(ALVOS.eq, 2) + ' m';
  document.getElementById('bMin').textContent = fmt(ALVOS.min, 2) + ' m';
  document.getElementById('explicacao').innerHTML = explicacao();
}

function grafico3D(h) {
  const lim = DELTA * 0.6;
  const dif = POLAR.Z.map(l => l.map(z => z - h));
  const plano = POLAR.Z.map(l => l.map(() => h));
  const dados = [
    { type: 'surface', x: POLAR.X, y: POLAR.Y, z: POLAR.Z, surfacecolor: dif, colorscale: CORES_DIF, cmin: -lim, cmax: lim,
      showscale: false, hovertemplate: 'z=%{z:.2f} m<extra></extra>' },
    { type: 'surface', x: POLAR.X, y: POLAR.Y, z: plano, opacity: 0.45, showscale: false,
      colorscale: [[0, '#2f6b4f'], [1, '#2f6b4f']], hovertemplate: 'plataforma h=%{z:.2f} m<extra></extra>' },
    ...PONTOS.map(({ p, nome, cor }) => ({
      type: 'scatter3d', mode: 'markers+text', x: [p.x], y: [p.y], z: [p.z + 0.04 * DELTA], text: [nome + ' ' + fmt(p.z, 2) + ' m'],
      textposition: 'top center', marker: { size: 6, color: cor }, textfont: { size: 14, color: cor }, hoverinfo: 'skip' })),
  ];
  const zmin = Math.min(EXT.minimo.z, h) - 0.2 * DELTA, zmax = Math.max(EXT.maximo.z, h) + 0.25 * DELTA;
  const layout = {
    margin: { l: 0, r: 0, t: 0, b: 0 }, showlegend: false, paper_bgcolor: 'rgba(0,0,0,0)',
    scene: { xaxis: { title: 'x (m)' }, yaxis: { title: 'y (m)' }, zaxis: { title: 'z (m)', range: [zmin, zmax] },
             aspectmode: 'manual', aspectratio: { x: 1, y: 1, z: 0.5 }, camera: { eye: { x: -1.2, y: -1.5, z: 1.35 } } },
    uirevision: 'fixo',
  };
  Plotly.react('g3d', dados, layout, { displaylogo: false, responsive: true });
}

function graficoMapa(h) {
  const lim = DELTA * 0.6;
  const dif = SUP.z.map(l => l.map(z => (z === null ? null : z - h)));
  const passo = DELTA / 12;
  const dados = [
    { type: 'heatmap', x: SUP.xs, y: SUP.ys, z: dif, zmin: -lim, zmax: lim, zsmooth: 'best', colorscale: CORES_DIF,
      colorbar: { title: { text: 'f − h (m)', side: 'right' }, len: 0.8, thickness: 14 },
      hovertemplate: 'x=%{x:.1f} y=%{y:.1f}<br>f − h = %{z:.2f} m<extra></extra>' },
    { type: 'contour', x: SUP.xs, y: SUP.ys, z: SUP.z, showscale: false, hoverinfo: 'skip',
      contours: { coloring: 'none', start: EXT.minimo.z + passo / 2, end: EXT.maximo.z, size: passo }, line: { color: 'rgba(0,0,0,.18)', width: 1 } },
    { type: 'contour', x: SUP.xs, y: SUP.ys, z: SUP.z, showscale: false, hoverinfo: 'skip',
      contours: { coloring: 'none', start: h, end: h, size: 1 }, line: { color: '#2f6b4f', width: 3 } },
    { type: 'scatter', mode: 'lines', x: CIRC.x, y: CIRC.y, line: { color: '#23262b', width: 2 }, hoverinfo: 'skip' },
    ...PONTOS.map(({ p, nome, cor }) => ({
      type: 'scatter', mode: 'markers+text', x: [p.x], y: [p.y], text: [nome + ' ' + ponto(p)],
      textposition: p.y > 0 ? 'top center' : 'bottom center', marker: { size: 11, color: cor, line: { color: '#fff', width: 2 } },
      textfont: { size: 13, color: cor }, hoverinfo: 'skip' })),
  ];
  const m = P.R * 1.12;
  const layout = {
    margin: { l: 50, r: 10, t: 10, b: 45 }, showlegend: false, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
    xaxis: { title: 'x (m)', range: [-m, m], zeroline: false }, yaxis: { title: 'y (m)', range: [-m * 1.05, m * 1.05], scaleanchor: 'x', zeroline: false },
    annotations: [{ x: 0, y: -m, text: 'linha verde: onde o terreno já está na altura h', showarrow: false, font: { size: 12, color: '#2f6b4f' } }],
  };
  Plotly.react('gmapa', dados, layout, { displaylogo: false, responsive: true });
}

function atualizarNumeros(h) {
  const v = volumes(h);
  document.getElementById('hValor').textContent = fmt(h, 2);
  document.getElementById('vCorte').textContent = fmt(v.corte) + ' m³';
  document.getElementById('vAterro').textContent = fmt(v.aterro) + ' m³';
  const s = document.getElementById('saldo');
  if (Math.abs(v.saldo) <= 0.002 * (v.corte + v.aterro) + 0.5) {
    s.innerHTML = '<b>Equilibrado:</b> a terra que sai dá exatamente para cobrir os buracos. Não precisa comprar nem levar terra embora.';
  } else if (v.saldo > 0) {
    s.innerHTML = '<b>Sobram ' + fmt(v.saldo) + ' m³</b> de terra: é preciso levar para fora (bota-fora).';
  } else {
    s.innerHTML = '<b>Faltam ' + fmt(-v.saldo) + ' m³</b> de terra: é preciso trazer de fora (empréstimo).';
  }
  if (h >= EXT.maximo.z - 1e-9) s.innerHTML += '<br>Acima do ponto mais alto: <b>só colocar</b> terra.';
  if (h <= EXT.minimo.z + 1e-9) s.innerHTML += '<br>Abaixo do ponto mais baixo: <b>só tirar</b> terra.';
  document.querySelectorAll('.botoes button').forEach(b => {
    b.classList.toggle('ativo', Math.abs(ALVOS[b.dataset.alvo] - h) < DELTA / 1000);
  });
}

let pendente = null;
function definirAltura(h) {
  document.getElementById('hSlider').value = h;
  atualizarNumeros(h);
  if (pendente) cancelAnimationFrame(pendente);
  pendente = requestAnimationFrame(() => { grafico3D(h); graficoMapa(h); pendente = null; });
}

// Texto das contas, com os números digitados
function explicacao() {
  const k2 = num(2 * P.k);
  let t = `<h3>0. Montando a fórmula</h3>
  <p>Pondo cada ponto medido na fórmula, a beirada leste dá L = c + a·R − k·R² e a oeste dá O = c − a·R − k·R².
  Subtraindo, o morro se cancela e sai o a; somando, a rampa se cancela e sai o k (o R² vem de x² + y² = R² na beirada, por Pitágoras).</p>
  <p class="conta">f(x, y) = ${num(P.c)}${termo(P.a, 'x')}${termo(P.b, 'y')}${termo(-P.k, '(x² + y²)')}</p>`;
  t += '<h3>1. Ponto crítico (dentro da área)</h3>';
  if (!PC) {
    t += `<p class="conta">f<sub>x</sub> = ${num(P.a)} &nbsp; f<sub>y</sub> = ${num(P.b)}</p>
    <p>Com k = 0 o terreno é um plano: ${P.a === 0 && P.b === 0 ? 'todo na mesma altura.' : 'as derivadas nunca são zero juntas, então não há ponto crítico. Os extremos estão na borda.'}</p>`;
  } else {
    t += `<p class="conta">f<sub>x</sub> = ${num(P.a)} − ${k2}x = 0 → x = ${coord(PC.x)}<br>
    f<sub>y</sub> = ${num(P.b)} − ${k2}y = 0 → y = ${coord(PC.y)}<br>f${ponto(PC)} = ${fmt(PC.z, 2)} m</p>
    <p>Teste do Hessiano: f<sub>xx</sub> = f<sub>yy</sub> = ${num(fxx())}, f<sub>xy</sub> = 0.<br>
    |Hf| = f<sub>xx</sub>·f<sub>yy</sub> − (f<sub>xy</sub>)² = (${num(fxx())})² − 0² = ${num(PC.D)} &gt; 0 e f<sub>xx</sub> ${fxx() < 0 ? '&lt;' : '&gt;'} 0 → <b>${PC.tipo}</b>.</p>`;
    if (!PC.dentro) t += `<p class="aviso">${ponto(PC)} fica <b>fora</b> do círculo (${coord(PC.x)}² + ${coord(PC.y)}² &gt; ${num(P.R)}²). Não conta: os extremos estão na borda.</p>`;
  }
  t += `<h3>2. Lagrange (na borda x² + y² = ${num(P.R * P.R)})</h3>`;
  if (!LAG.length) {
    t += `<p>Com a = b = 0, na borda f = ${num(P.c)} − ${num(P.k)}·${num(P.R * P.R)} = ${fmt(f(P.R, 0), 2)} m em todos os pontos.</p>`;
  } else {
    const yx = P.a === 0 ? 'x = 0' : P.b === 0 ? 'y = 0' : 'y = (' + num(P.b) + '/' + num(P.a) + ')·x';
    t += `<p class="conta">∇f = λ∇g:<br>${num(P.a)} − ${k2}x = 2λx<br>${num(P.b)} − ${k2}y = 2λy<br>
    → ${num(P.a)}/x = ${num(P.b)}/y → ${yx}<br>na borda → ${ponto(LAG[0])} e ${ponto(LAG[1])}</p>
    <table class="tabela"><tr><th>Ponto</th><th>λ</th><th>f (m)</th></tr>
    ${LAG.map(p => `<tr><td>${ponto(p)}</td><td>${fmt(p.lambda, 4)}</td><td>${fmt(p.z, 2)}</td></tr>`).join('')}</table>`;
  }
  t += `<h3>3. Comparando os candidatos</h3>
  <table class="tabela"><tr><th>Ponto</th><th>De onde veio</th><th>f (m)</th></tr>
  ${EXT.todos.map(p => `<tr><td>${ponto(p)}</td><td>${p.origem}</td><td>${fmt(p.z, 2)}</td></tr>`).join('')}</table>
  <p>Maior: <b>${fmt(EXT.maximo.z, 2)} m</b> (máximo global). Menor: <b>${fmt(EXT.minimo.z, 2)} m</b> (mínimo global).
  A plataforma faz sentido entre esses dois valores.</p>
  <h3>4. Volume</h3>
  <p>Dividimos a área em quadradinhos de ${fmt(LADO_CELULA, 2)} m × ${fmt(LADO_CELULA, 2)} m (ΔA = ${fmt(LADO_CELULA ** 2, 4)} m²) e somamos:</p>
  <p class="conta">Tirar = Σ (f − h)·ΔA &nbsp;onde f &gt; h<br>Colocar = Σ (h − f)·ΔA &nbsp;onde f &lt; h</p>
  <p>Tirar = colocar quando h é a <b>média</b> das alturas dos quadradinhos: ${fmt(H_EQ, 2)} m.</p>`;
  return t;
}

// Entrada: 5 alturas medidas (principal) ou as letras (avançado)
const MEDIDAS_PADRAO = medicoesDasLetras(PADRAO);   // centro 100, norte 99, sul 91, leste 98, oeste 92, raio 50
let MED = { ...MEDIDAS_PADRAO };
let LETRAS = letrasDasMedicoes(MED);
const formM = document.getElementById('medidas');
const form = document.getElementById('entrada');
const campo = v => num(Math.round(v * 1e6) / 1e6).replace(/\./g, '');
function preencher() {
  for (const n of ['c', 'a', 'b', 'k', 'R']) form.elements[n].value = campo(P[n]);
  for (const n of ['C', 'N', 'S', 'L', 'O', 'R']) formM.elements[n].value = campo(MED[n]);
}

// Mostra como cada letra saiu das medições
function mostrarLetras() {
  const m = MED, l = LETRAS, R = num(m.R), R2 = num(m.R * m.R);
  let t = `c = centro = <b>${num(l.c)}</b><br>
  a = (leste − oeste) ÷ (2·${R}) = (${num(m.L)} − ${num(m.O)}) ÷ ${num(2 * m.R)} = <b>${num(l.a)}</b><br>
  b = (norte − sul) ÷ (2·${R}) = (${num(m.N)} − ${num(m.S)}) ÷ ${num(2 * m.R)} = <b>${num(l.b)}</b><br>
  k = (centro − média dos 4 lados) ÷ ${R}² = (${num(m.C)} − ${num((m.N + m.S + m.L + m.O) / 4)}) ÷ ${R2} = <b>${num(l.k)}</b>`;
  if (Math.abs(l.kLO - l.kNS) > 1e-9 * Math.max(1, Math.abs(l.k)))
    t += `<p class="aviso">Leste-oeste dá k = ${num(l.kLO)} e norte-sul dá k = ${num(l.kNS)}. O terreno não tem exatamente esse formato: usamos a média (aproximação).</p>`;
  document.getElementById('letras').innerHTML = t;
}

function aplicar(novo, origem) {
  const erro = document.getElementById(origem === 'letras' ? 'erro' : 'erroM');
  document.getElementById('erro').textContent = document.getElementById('erroM').textContent = '';
  for (const n of ['c', 'a', 'b', 'k', 'R']) {
    if (!Number.isFinite(novo[n])) { erro.textContent = 'Valor inválido em ' + n + '. Use números, por exemplo 0,06.'; return; }
  }
  if (novo.R <= 0) { erro.textContent = 'O raio R precisa ser maior que zero.'; return; }
  if (novo.R > 1000) { erro.textContent = 'Use um raio de até 1000 m.'; return; }
  Object.assign(P, { c: novo.c, a: novo.a, b: novo.b, k: novo.k, R: novo.R });
  if (origem === 'letras') { MED = medicoesDasLetras(P); LETRAS = letrasDasMedicoes(MED); }
  preencher();
  mostrarLetras();
  recalcular();
  definirAltura(H_EQ);
}
formM.addEventListener('submit', e => {
  e.preventDefault();
  const m = {};
  for (const n of ['C', 'N', 'S', 'L', 'O', 'R']) {
    m[n] = lerNumero(formM.elements[n].value);
    if (!Number.isFinite(m[n])) { document.getElementById('erroM').textContent = 'Valor inválido em ' + formM.elements[n].parentElement.firstChild.textContent.trim() + '. Use números, por exemplo 98,5.'; return; }
  }
  if (!(m.R > 0) || m.R > 1000) { document.getElementById('erroM').textContent = 'O raio precisa estar entre 0 e 1000 m.'; return; }
  MED = m;
  LETRAS = letrasDasMedicoes(m);
  aplicar(LETRAS, 'medidas');
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const novo = {};
  for (const n of ['c', 'a', 'b', 'k', 'R']) novo[n] = lerNumero(form.elements[n].value);
  aplicar(novo, 'letras');
});
document.getElementById('exemplo').addEventListener('click', () => {
  MED = { ...MEDIDAS_PADRAO }; LETRAS = letrasDasMedicoes(MED);
  aplicar({ ...PADRAO }, 'medidas');
});

const slider = document.getElementById('hSlider');
slider.addEventListener('input', () => definirAltura(parseFloat(slider.value)));
document.querySelectorAll('.botoes button').forEach(b => b.addEventListener('click', () => definirAltura(ALVOS[b.dataset.alvo])));

preencher();
mostrarLetras();
recalcular();
definirAltura(H_EQ);
