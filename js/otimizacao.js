// Volume de terra para deixar o terreno plano na altura h.
// Dividimos a área em quadradinhos de lado d. Em cada um, a terra acima de h
// é corte (tirar) e o buraco abaixo de h é aterro (colocar):
//   corte  = Σ (f − h)·ΔA  onde f > h
//   aterro = Σ (h − f)·ΔA  onde f < h

const LADO_CELULA = 0.5;               // metros → ΔA = 0,25 m²

const CELULAS = (function () {
  const alturas = [];
  const d = LADO_CELULA;
  for (let y = -RAIO + d / 2; y < RAIO; y += d)
    for (let x = -RAIO + d / 2; x < RAIO; x += d)
      if (dentroDaArea(x, y)) alturas.push(f(x, y));
  return alturas;
})();

function volumes(h) {
  const dA = LADO_CELULA * LADO_CELULA;
  let corte = 0, aterro = 0;
  for (const z of CELULAS) {
    if (z > h) corte += (z - h) * dA;
    else aterro += (h - z) * dA;
  }
  return { corte, aterro, saldo: corte - aterro };
}

// Altura de equilíbrio (tirar = colocar): corte − aterro = Σ(f − h)·ΔA = 0
// → h = média das alturas
function alturaEquilibrio() {
  return CELULAS.reduce((s, z) => s + z, 0) / CELULAS.length;
}

function areaTotal() {
  return CELULAS.length * LADO_CELULA * LADO_CELULA;
}
