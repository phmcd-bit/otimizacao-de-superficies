// Máximos e mínimos de f na área circular x² + y² ≤ 50².

// 1) Ponto crítico no interior: fx = 0 e fy = 0
//    0,06 − 0,004x = 0 → x = 15      0,08 − 0,004y = 0 → y = 20
function pontoCritico() {
  const x = 0.06 / 0.004, y = 0.08 / 0.004;
  const D = FXX * FYY - FXY * FXY;           // teste do Hessiano
  let tipo = 'sela';
  if (D > 0) tipo = FXX < 0 ? 'máximo' : 'mínimo';
  return { x, y, z: f(x, y), D, tipo };
}

// 2) Lagrange na borda g(x, y) = x² + y² = 2500
//    ∇f = λ∇g:  0,06 − 0,004x = 2λx  e  0,08 − 0,004y = 2λy
//    Isolando λ e igualando: 0,06/x = 0,08/y → y = 4x/3
//    Na borda: x² + (16/9)x² = 2500 → x² = 900 → x = ±30
function candidatosLagrange() {
  return [30, -30].map(x => {
    const y = 4 * x / 3;
    const lambda = fx(x, y) / (2 * x);
    return { x, y, z: f(x, y), lambda };
  });
}

// 3) Comparação: o maior valor é o máximo global e o menor, o mínimo global
function extremosGlobais() {
  const c = pontoCritico();
  const todos = [{ ...c, origem: 'ponto crítico' },
                 ...candidatosLagrange().map(p => ({ ...p, origem: 'Lagrange (borda)' }))];
  const maximo = todos.reduce((a, b) => (b.z > a.z ? b : a));
  const minimo = todos.reduce((a, b) => (b.z < a.z ? b : a));
  return { todos, maximo, minimo };
}
