// Máximos e mínimos de f na área circular x² + y² ≤ R².

// 1) Ponto crítico no interior: fx = 0 e fy = 0
//    a − 2kx = 0 → x = a/(2k)      b − 2ky = 0 → y = b/(2k)
function pontoCritico() {
  if (P.k === 0) return null;                       // sem termo x² + y²: não há ponto crítico isolado
  const x = P.a / (2 * P.k), y = P.b / (2 * P.k);
  const D = fxx() * fyy() - fxy() ** 2;            // teste do Hessiano: |Hf| = 4k²
  let tipo = 'sela';
  if (D > 0) tipo = fxx() < 0 ? 'máximo' : 'mínimo';
  return { x, y, z: f(x, y), D, tipo, dentro: dentroDaArea(x, y) };
}

// 2) Lagrange na borda g(x, y) = x² + y² = R²
//    ∇f = λ∇g:  a − 2kx = 2λx  e  b − 2ky = 2λy
//    Isolando λ: λ = a/(2x) − k = b/(2y) − k  →  a/x = b/y  →  y = (b/a)·x
//    Na borda: x = ±R·a/√(a² + b²),  y = ±R·b/√(a² + b²)
function candidatosLagrange() {
  const n = Math.hypot(P.a, P.b);
  if (n === 0) return [];                           // a = b = 0: f é igual em toda a borda
  return [1, -1].map(s => {
    const x = s * P.R * P.a / n, y = s * P.R * P.b / n;
    const lambda = s * n / (2 * P.R) - P.k;
    return { x, y, z: f(x, y), lambda };
  });
}

// 3) Comparação: o maior valor é o máximo global e o menor, o mínimo global
function extremosGlobais() {
  const todos = [];
  const c = pontoCritico();
  if (c && c.dentro) todos.push({ ...c, origem: 'ponto crítico' });
  const lag = candidatosLagrange();
  if (lag.length) lag.forEach(p => todos.push({ ...p, origem: 'Lagrange (borda)' }));
  else todos.push({ x: P.R, y: 0, z: f(P.R, 0), origem: 'borda (toda igual)' });
  const maximo = todos.reduce((m, p) => (p.z > m.z ? p : m));
  const minimo = todos.reduce((m, p) => (p.z < m.z ? p : m));
  return { todos, maximo, minimo };
}
