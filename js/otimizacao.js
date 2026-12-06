/* =============================================================
   MÓDULO 3 — OTIMIZAÇÃO
   ============================================================= */

/* Possibilidade 1: plataforma horizontal z = c.
   Medimos o terreno numa malha de 256 pontos (células de 5 m × 5 m) e
   minimizamos E(c) = Σ (f_k − c)²  →  E'(c) = −2 Σ (f_k − c) = 0  →  c = média. */
function plataformaHorizontal(lado = 5) {
  const pts = [];
  for (let x = DOMINIO.min + lado / 2; x < DOMINIO.max; x += lado)
    for (let y = DOMINIO.min + lado / 2; y < DOMINIO.max; y += lado) pts.push(f(x, y));
  const c = pts.reduce((s, z) => s + z, 0) / pts.length;
  let corte = 0, aterro = 0;
  for (const z of pts) { if (z > c) corte += (z - c) * lado * lado; else aterro += (c - z) * lado * lado; }
  return { c, corte, aterro, n: pts.length };
}

/* Possibilidade 3 (detalhada): estrada reta y = x + 30.
   Máximo e mínimo de f sobre a estrada, por Lagrange, com g(x, y) = y − x = 30.
   ∇f = λ∇g, ∇g = (−1, 1):
      (6/25)(1 − u²) = −λ   e   (6/25)(1 − v²) = λ
   Somando:  (1 − u²) + (1 − v²) = 0  →  u² + v² = 2
   Na estrada v = u + 1,2:  u² + (u + 1,2)² = 2  →  u² + 1,2u − 0,28 = 0
   →  u = (−1,2 ± 1,6)/2  →  u = 0,2  ou  u = −1,4 */
const ESTRADA = { k: 30, xIni: -40, xFim: 10 }; // trecho dentro do lote: x de −40 a 10

function lagrangeEstrada() {
  const candidatos = [0.2, -1.4].map(u => {
    const v = u + ESTRADA.k / 25;
    const x = 25 * u, y = 25 * v;
    const [, fy] = gradiente(x, y);
    return { x, y, z: f(x, y), lambda: fy, tipo: 'Lagrange' };
  });
  const pontas = [ESTRADA.xIni, ESTRADA.xFim].map(x => ({ x, y: x + ESTRADA.k, z: f(x, x + ESTRADA.k), tipo: 'Ponta da estrada' }));
  const todos = [...candidatos, ...pontas];
  const max = todos.reduce((a, b) => (b.z > a.z ? b : a));
  const min = todos.reduce((a, b) => (b.z < a.z ? b : a));
  return { candidatos, pontas, max, min };
}
