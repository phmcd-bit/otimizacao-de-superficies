/* =============================================================
   MÓDULO 2 — ANÁLISE DO TERRENO
   ============================================================= */

/* Pontos críticos, resolvidos à mão:
   f_x = 0 → 1 − u² = 0 → u = ±1 → x = ±25
   f_y = 0 → 1 − v² = 0 → v = ±1 → y = ±25 */
const CRITICOS = [[25, 25], [-25, 25], [25, -25], [-25, -25]];

/* Teste do Hessiano (Teorema 12): |Hf| = f_xx·f_yy − (f_xy)² */
function classificar(x, y) {
  const { fxx, fyy, fxy } = hessiana(x, y);
  const H = fxx * fyy - fxy * fxy;
  let tipo;
  if (H > 0 && fxx < 0) tipo = 'Máximo local (morro)';
  else if (H > 0 && fxx > 0) tipo = 'Mínimo local (depressão)';
  else if (H < 0) tipo = 'Ponto de sela';
  else tipo = 'Inconclusivo';
  return { x, y, z: f(x, y), fxx, fyy, H, tipo };
}

function pontosCriticos() {
  return CRITICOS.map(([x, y]) => classificar(x, y));
}

/* Plano tangente em (a, b): z = f(a,b) + f_x(a,b)(x − a) + f_y(a,b)(y − b) */
function planoTangente(a, b) {
  const [fx, fy] = gradiente(a, b);
  const z0 = f(a, b);
  return { a, b, z0, fx, fy, L: (x, y) => z0 + fx * (x - a) + fy * (y - b) };
}

/* Derivada direcional (Teorema 10): D_u f = ∇f · u,  u = (cos θ, sen θ) */
function derivadaDirecional(x, y, thetaGraus) {
  const t = thetaGraus * Math.PI / 180;
  const [fx, fy] = gradiente(x, y);
  return fx * Math.cos(t) + fy * Math.sin(t);
}

/* Caminho da água: passos de 0,5 m na direção de maior decrescimento, −∇f */
function caminhoDaAgua(x, y, passo = 0.5, maxPassos = 3000) {
  const pts = [[x, y]];
  for (let i = 0; i < maxPassos; i++) {
    const [gx, gy] = gradiente(x, y);
    const n = Math.hypot(gx, gy);
    if (n < 1e-3) break;
    const nx = x - passo * gx / n, ny = y - passo * gy / n;
    if (!dentroDoDominio(nx, ny) || f(nx, ny) >= f(x, y)) break;
    x = nx; y = ny;
    pts.push([x, y]);
  }
  return pts;
}
