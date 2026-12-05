/* =============================================================
   MÓDULO 2 — ANÁLISE DIFERENCIAL DO TERRENO
   Pontos críticos, teste do Hessiano, extremos globais,
   plano tangente, derivada direcional e caminho da água.
   ============================================================= */

/* Busca de um ponto crítico (Definição 14: ∇f(a, b) = (0, 0)).
   Partindo de (x, y), testa o próprio ponto e os 8 vizinhos a uma distância
   "passo" e vai para aquele com menor |∇f|. Quando nenhum vizinho é melhor,
   reduz o passo pela metade. Assim chega, por tentativas cada vez mais finas,
   a um ponto onde o gradiente é zero. */
function buscarPontoCritico(x, y, passo = 2.5) {
  const normaGrad = (a, b) => { const [gx, gy] = gradiente(a, b); return Math.hypot(gx, gy); };
  let melhor = normaGrad(x, y);
  while (passo > 1e-9) {
    let nx = x, ny = y;
    for (const dx of [-passo, 0, passo]) {
      for (const dy of [-passo, 0, passo]) {
        const v = normaGrad(x + dx, y + dy);
        if (v < melhor) { melhor = v; nx = x + dx; ny = y + dy; }
      }
    }
    if (nx === x && ny === y) passo /= 2; else { x = nx; y = ny; }
    if (!dentroDoDominio(x, y)) return null;
  }
  return melhor < 1e-6 ? [x, y] : null; // só aceita se o gradiente for (praticamente) nulo
}

/* Teste do Hessiano (Teorema 12): |Hf| = f_xx·f_yy − (f_xy)² */
function classificar(x, y) {
  const { fxx, fxy, fyy } = hessiana(x, y);
  const D = fxx * fyy - fxy * fxy;
  let tipo;
  if (D > 0 && fxx < 0) tipo = 'Máximo local';
  else if (D > 0 && fxx > 0) tipo = 'Mínimo local';
  else if (D < 0) tipo = 'Ponto de sela';
  else tipo = 'Inconclusivo';
  return { tipo, D, fxx, fxy, fyy };
}

/* Começa a busca em vários pontos do lote e guarda as soluções distintas */
function pontosCriticos(espaco = 5) {
  const achados = [];
  for (let x0 = DOMINIO.min; x0 <= DOMINIO.max; x0 += espaco) {
    for (let y0 = DOMINIO.min; y0 <= DOMINIO.max; y0 += espaco) {
      const p = buscarPontoCritico(x0, y0);
      if (p && !achados.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3)) achados.push(p);
    }
  }
  return achados
    .map(([x, y]) => ({ x, y, z: f(x, y), ...classificar(x, y) }))
    .sort((a, b) => b.z - a.z);
}

/* Extremos globais pela Definição 13: f(a, b) ≥ f(x, y) (ou ≤) para TODO ponto do lote.
   Comparamos os pontos críticos com todos os pontos de uma malha fina (0,25 m) do lote. */
function extremosGlobais(criticos) {
  const cand = criticos.map(p => ({ x: p.x, y: p.y, z: p.z }));
  for (let x = DOMINIO.min; x <= DOMINIO.max + 1e-9; x += 0.25) {
    for (let y = DOMINIO.min; y <= DOMINIO.max + 1e-9; y += 0.25) cand.push({ x, y, z: f(x, y) });
  }
  let gMax = cand[0], gMin = cand[0];
  for (const c of cand) { if (c.z > gMax.z) gMax = c; if (c.z < gMin.z) gMin = c; }
  return { max: gMax, min: gMin };
}

/* Plano tangente / aproximação linear em P = (a, b):
   z = f(a,b) + f_x(a,b)(x − a) + f_y(a,b)(y − b) */
function planoTangente(a, b) {
  const [fx, fy] = gradiente(a, b);
  return { a, b, z0: f(a, b), fx, fy, L: (x, y) => f(a, b) + fx * (x - a) + fy * (y - b) };
}

/* Derivada direcional (Teorema 10): D_u f = ∇f · u,   u = (cos θ, sen θ) */
function derivadaDirecional(x, y, thetaGraus) {
  const t = thetaGraus * Math.PI / 180;
  const [gx, gy] = gradiente(x, y);
  return gx * Math.cos(t) + gy * Math.sin(t);
}

/* Direção de maior crescimento (ângulo do gradiente, em graus) */
function direcaoMaiorSubida(x, y) {
  const [gx, gy] = gradiente(x, y);
  return Math.atan2(gy, gx) * 180 / Math.PI;
}

/* Classificação da declividade (%), Lei 6.766/79: ≥ 30% não pode ser loteado sem exigências */
function classeDeclividade(pct) {
  if (pct < 5) return 'Plano / suave';
  if (pct < 15) return 'Moderado';
  if (pct < 30) return 'Forte (exige contenção)';
  return 'Inadequado para lotear (≥ 30%)';
}

/* Caminho da água da chuva: a cada passo de 0,5 m, anda na direção de maior
   decrescimento, −∇f (como no exemplo do avião da apostila). Nessa direção a
   taxa de variação é D_u f = −|∇f| < 0, então a água só desce. Para quando o
   gradiente fica praticamente nulo (fundo do vale), quando sai do lote ou
   quando não consegue mais descer. */
function caminhoDaAgua(x, y, passo = 0.5, maxPassos = 4000) {
  const pts = [[x, y, f(x, y)]];
  for (let i = 0; i < maxPassos; i++) {
    const [gx, gy] = gradiente(x, y);
    const n = Math.hypot(gx, gy);
    if (n < 1e-4) break;
    const nx = x - passo * gx / n, ny = y - passo * gy / n;
    if (!dentroDoDominio(nx, ny)) break;
    if (f(nx, ny) >= f(x, y)) break;
    x = nx; y = ny;
    pts.push([x, y, f(x, y)]);
  }
  return pts;
}

/* Regra da cadeia (Caso I) num caminho reto r(t) = P + t·(cos θ, sen θ):
   dz/dt = f_x · dx/dt + f_y · dy/dt = f_x·cos θ + f_y·sen θ */
function regraDaCadeiaReta(x, y, thetaGraus) {
  const t = thetaGraus * Math.PI / 180;
  const [fx, fy] = gradiente(x, y);
  return { dxdt: Math.cos(t), dydt: Math.sin(t), fx, fy, dzdt: fx * Math.cos(t) + fy * Math.sin(t) };
}
