/* =============================================================
   MÓDULO 1 — MODELO DO TERRENO
   Lote D = [-40, 40] x [-40, 40] (metros).

   f(x, y) = 100 + 2·h(u) + 2·h(v),   com  h(t) = 3t − t³,
   u = x / 25  e  v = y / 25.

   Tudo aqui pode ser feito à mão: é um polinômio.
   ============================================================= */

const DOMINIO = { min: -40, max: 40 };

function h(t) { return 3 * t - t ** 3; }

/* Altura do terreno (m) */
function f(x, y) {
  return 100 + 2 * h(x / 25) + 2 * h(y / 25);
}

/* Derivadas parciais (regra da cadeia: d/dx = d/du · du/dx, com du/dx = 1/25)
   f_x = 2·(3 − 3u²)·(1/25) = (6/25)(1 − u²)
   f_y = (6/25)(1 − v²) */
function gradiente(x, y) {
  const u = x / 25, v = y / 25;
  return [0.24 * (1 - u * u), 0.24 * (1 - v * v)];
}

/* Derivadas de 2ª ordem
   f_xx = (6/25)(−2u)(1/25) = −12u/625,   f_yy = −12v/625,   f_xy = f_yx = 0 */
function hessiana(x, y) {
  const u = x / 25, v = y / 25;
  return { fxx: -12 * u / 625, fyy: -12 * v / 625, fxy: 0 };
}

function dentroDoDominio(x, y) {
  return x >= DOMINIO.min && x <= DOMINIO.max && y >= DOMINIO.min && y <= DOMINIO.max;
}

/* Amostragem regular para os gráficos */
function amostrarSuperficie(passo = 1) {
  const xs = [];
  for (let t = DOMINIO.min; t <= DOMINIO.max + 1e-9; t += passo) xs.push(t);
  const z = xs.map(y => xs.map(x => f(x, y)));
  return { xs, ys: xs, z };
}
