/* =============================================================
   MÓDULO 1 — MODELO DO TERRENO
   Superfície z = f(x, y) definida no lote quadrado
   D = [-50, 50] x [-50, 50] (metros).

   f(x, y) = z0 + Σ A_i · exp( -[(x - x_i)² + (y - y_i)²] / s_i )

   A_i > 0  → morro (elevação)      A_i < 0 → depressão
   (x_i, y_i) → centro da feição     s_i     → "largura" da feição
   ============================================================= */

const DOMINIO = { min: -50, max: 50 };

const TERRENO_PADRAO = {
  base: 100, // cota de referência z0 (m)
  feicoes: [
    { nome: 'Morro principal',   A:  8, x0:  15, y0:  18, s: 400 },
    { nome: 'Depressão',         A: -5, x0: -18, y0: -15, s: 300 },
    { nome: 'Morro secundário',  A:  4, x0: -22, y0:  28, s: 250 },
  ],
};

let terreno = clonarTerreno(TERRENO_PADRAO);

function clonarTerreno(t) {
  return JSON.parse(JSON.stringify(t));
}

/* Termo exponencial de uma feição: g_i(x, y) = A_i · exp(-r²/s_i) */
function termo(e, x, y) {
  const r2 = (x - e.x0) ** 2 + (y - e.y0) ** 2;
  return e.A * Math.exp(-r2 / e.s);
}

/* Função altura f(x, y) */
function f(x, y) {
  let z = terreno.base;
  for (const e of terreno.feicoes) z += termo(e, x, y);
  return z;
}

/* Gradiente ∇f = (f_x, f_y)
   Regra da cadeia: d/dx [A·e^{u}] = A·e^{u}·u_x, com u = -r²/s → u_x = -2(x - x0)/s */
function gradiente(x, y) {
  let fx = 0, fy = 0;
  for (const e of terreno.feicoes) {
    const g = termo(e, x, y);
    fx += g * (-2 * (x - e.x0) / e.s);
    fy += g * (-2 * (y - e.y0) / e.s);
  }
  return [fx, fy];
}

/* Derivadas de 2ª ordem (matriz Hessiana)
   f_xx = g·(u_x² - 2/s),  f_yy = g·(u_y² - 2/s),  f_xy = f_yx = g·u_x·u_y  (Clairaut) */
function hessiana(x, y) {
  let fxx = 0, fyy = 0, fxy = 0;
  for (const e of terreno.feicoes) {
    const g = termo(e, x, y);
    const ux = -2 * (x - e.x0) / e.s;
    const uy = -2 * (y - e.y0) / e.s;
    fxx += g * (ux * ux - 2 / e.s);
    fyy += g * (uy * uy - 2 / e.s);
    fxy += g * ux * uy;
  }
  return { fxx, fxy, fyy };
}

function dentroDoDominio(x, y) {
  return x >= DOMINIO.min && x <= DOMINIO.max && y >= DOMINIO.min && y <= DOMINIO.max;
}

/* Amostragem regular para os gráficos */
function amostrarSuperficie(passo = 1) {
  const xs = [], ys = [], z = [], decl = [];
  for (let v = DOMINIO.min; v <= DOMINIO.max + 1e-9; v += passo) { xs.push(v); ys.push(v); }
  for (const y of ys) {
    const linhaZ = [], linhaD = [];
    for (const x of xs) {
      linhaZ.push(f(x, y));
      const [gx, gy] = gradiente(x, y);
      linhaD.push(100 * Math.hypot(gx, gy)); // declividade em %
    }
    z.push(linhaZ); decl.push(linhaD);
  }
  return { xs, ys, z, decl };
}
