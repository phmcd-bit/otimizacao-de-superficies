/* =============================================================
   MÓDULO 2 — ANÁLISE DIFERENCIAL DO TERRENO
   Pontos críticos, teste da 2ª derivada, extremos globais,
   plano tangente, derivada direcional e escoamento da água.
   ============================================================= */

/* Método de Newton para resolver ∇f(x, y) = (0, 0).
   Ideia: aproximação linear do gradiente  ∇f(p + d) ≈ ∇f(p) + H(p)·d = 0
   → resolve H·d = -∇f  e atualiza p ← p + d. */
function newton(x, y, maxIter = 60) {
  for (let i = 0; i < maxIter; i++) {
    const [gx, gy] = gradiente(x, y);
    const { fxx, fxy, fyy } = hessiana(x, y);
    const D = fxx * fyy - fxy * fxy;
    if (Math.abs(D) < 1e-14) return null;
    const dx = ( fyy * gx - fxy * gy) / D;   // H⁻¹·∇f (regra de Cramer)
    const dy = (-fxy * gx + fxx * gy) / D;
    x -= dx; y -= dy;
    if (!dentroDoDominio(x, y)) return null;
    if (Math.hypot(dx, dy) < 1e-10) break;
  }
  const [gx, gy] = gradiente(x, y);
  return Math.hypot(gx, gy) < 1e-8 ? [x, y] : null;
}

/* Teste da segunda derivada: D = f_xx·f_yy − (f_xy)² */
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

/* Varre o lote com "chutes" iniciais e guarda as soluções distintas */
function pontosCriticos(passo = 5) {
  const achados = [];
  for (let x0 = DOMINIO.min; x0 <= DOMINIO.max; x0 += passo) {
    for (let y0 = DOMINIO.min; y0 <= DOMINIO.max; y0 += passo) {
      const p = newton(x0, y0);
      if (p && !achados.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-4)) achados.push(p);
    }
  }
  return achados
    .map(([x, y]) => ({ x, y, z: f(x, y), ...classificar(x, y) }))
    .sort((a, b) => b.z - a.z);
}

/* Extremos globais no domínio fechado (Weierstrass):
   candidatos = pontos críticos do interior + pontos da fronteira.
   Na fronteira cada lado é uma função de UMA variável (ex.: x = 50 → f(50, y)). */
function extremosGlobais(criticos) {
  const cand = criticos.map(p => ({ x: p.x, y: p.y, z: p.z, origem: 'interior' }));
  const { min, max } = DOMINIO;
  for (let t = min; t <= max + 1e-9; t += 0.05) {
    for (const [x, y] of [[t, min], [t, max], [min, t], [max, t]]) {
      cand.push({ x, y, z: f(x, y), origem: 'fronteira' });
    }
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

/* Derivada direcional: D_u f = ∇f · u,   u = (cos θ, sin θ) */
function derivadaDirecional(x, y, thetaGraus) {
  const t = thetaGraus * Math.PI / 180;
  const [gx, gy] = gradiente(x, y);
  return gx * Math.cos(t) + gy * Math.sin(t);
}

/* Direção de maior subida (ângulo do gradiente, em graus) */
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

/* Caminho da água da chuva: anda sempre na direção −∇f (maior descida).
   Regra da cadeia ao longo da curva r(t): dz/dt = ∇f · r'(t) = −|∇f|² ≤ 0,
   ou seja, a altura nunca aumenta. É o mesmo princípio da descida do gradiente
   usada para treinar modelos de IA. */
function caminhoDaAgua(x, y, passo = 0.5, maxPassos = 4000) {
  const pts = [[x, y, f(x, y)]];
  for (let i = 0; i < maxPassos; i++) {
    const [gx, gy] = gradiente(x, y);
    const n = Math.hypot(gx, gy);
    if (n < 1e-4) break;                       // chegou a um ponto crítico
    const nx = x - passo * gx / n, ny = y - passo * gy / n;
    if (!dentroDoDominio(nx, ny)) break;       // saiu do lote
    if (f(nx, ny) >= f(x, y)) break;           // fundo do vale (não desce mais)
    x = nx; y = ny;
    pts.push([x, y, f(x, y)]);
  }
  return pts;
}
