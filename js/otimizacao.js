// Volume de terra para deixar o terreno plano na altura h.
// Dividimos a área em quadradinhos de lado d. Em cada um, a terra acima de h
// é corte (tirar) e o buraco abaixo de h é aterro (colocar):
//   corte  = Σ (f − h)·ΔA  onde f > h
//   aterro = Σ (h − f)·ΔA  onde f < h

let LADO_CELULA = 0.5;
let CELULAS = [];

// Refaz os quadradinhos (chamar quando c, a, b, k ou R mudarem).
// Até 200 quadradinhos por lado: com R = 50, d = 0,5 m.
function prepararCelulas() {
  LADO_CELULA = Math.max(0.5, (2 * P.R) / 200);
  const d = LADO_CELULA;
  CELULAS = [];
  for (let y = -P.R + d / 2; y < P.R; y += d)
    for (let x = -P.R + d / 2; x < P.R; x += d)
      if (dentroDaArea(x, y)) CELULAS.push(f(x, y));
}

function volumes(h) {
  const dA = LADO_CELULA * LADO_CELULA;
  let corte = 0, aterro = 0;
  for (const z of CELULAS) {
    if (z > h) corte += (z - h) * dA;
    else aterro += (h - z) * dA;
  }
  return { corte, aterro, saldo: corte - aterro };
}

// Altura de equilíbrio (tirar = colocar): Σ (f − h)·ΔA = 0 → h = média das alturas.
// No círculo a média de x e de y é 0 e a de x² + y² é R²/2, então a média exata é c − k·R²/2.
function alturaEquilibrio() {
  return CELULAS.reduce((s, z) => s + z, 0) / CELULAS.length;
}
function alturaEquilibrioExata() {
  return P.c - P.k * P.R * P.R / 2;
}
