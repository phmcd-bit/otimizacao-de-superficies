// Terreno: altura z = f(x, y) em metros, dentro de uma área circular de raio 50 m.
// f(x, y) = 100 + 0,06x + 0,08y − 0,002(x² + y²)

const RAIO = 50;

function f(x, y) {
  return 100 + 0.06 * x + 0.08 * y - 0.002 * (x * x + y * y);
}

// Derivadas parciais
function fx(x, y) { return 0.06 - 0.004 * x; }
function fy(x, y) { return 0.08 - 0.004 * y; }

// Derivadas de 2ª ordem (constantes)
const FXX = -0.004, FYY = -0.004, FXY = 0;

function dentroDaArea(x, y) {
  return x * x + y * y <= RAIO * RAIO;
}

// Grade para desenhar: fora do círculo fica vazio (null)
function amostrarSuperficie(passo) {
  const xs = [], ys = [], z = [];
  for (let v = -RAIO; v <= RAIO + 1e-9; v += passo) { xs.push(v); ys.push(v); }
  for (const y of ys) z.push(xs.map(x => (dentroDaArea(x, y) ? f(x, y) : null)));
  return { xs, ys, z };
}
