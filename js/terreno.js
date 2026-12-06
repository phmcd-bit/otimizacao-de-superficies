// Terreno: altura z = f(x, y) em metros, numa área circular de raio R.
// f(x, y) = c + a·x + b·y − k·(x² + y²)
// Os números c, a, b, k e R são digitados na tela (o exemplo padrão está abaixo).

const PADRAO = { c: 100, a: 0.06, b: 0.08, k: 0.002, R: 50 };
const P = { ...PADRAO };

function f(x, y) {
  return P.c + P.a * x + P.b * y - P.k * (x * x + y * y);
}

// Derivadas parciais
function fx(x, y) { return P.a - 2 * P.k * x; }
function fy(x, y) { return P.b - 2 * P.k * y; }

// Derivadas de 2ª ordem (constantes)
function fxx() { return -2 * P.k; }
function fyy() { return -2 * P.k; }
function fxy() { return 0; }

function dentroDaArea(x, y) {
  return x * x + y * y <= P.R * P.R + 1e-9;
}

// Grade para desenhar o mapa: fora do círculo fica vazio (null)
function amostrarSuperficie(passo) {
  const xs = [], ys = [], z = [];
  for (let v = -P.R; v <= P.R + 1e-9; v += passo) { xs.push(v); ys.push(v); }
  for (const y of ys) z.push(xs.map(x => (dentroDaArea(x, y) ? f(x, y) : null)));
  return { xs, ys, z };
}
