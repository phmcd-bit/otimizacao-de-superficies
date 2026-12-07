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

// As letras saem de 5 alturas medidas: centro C e beirada N, S, L, O (a R metros do centro).
// Pondo cada ponto na fórmula:  L = c + aR − kR²,  O = c − aR − kR²  (e o mesmo para N e S).
//   subtrair lados opostos cancela o morro:  a = (L − O)/(2R),  b = (N − S)/(2R)
//   somar lados opostos cancela a rampa:     k = (C − média dos lados)/R²
function letrasDasMedicoes(m) {
  const R2 = m.R * m.R;
  const kLO = (m.C - (m.L + m.O) / 2) / R2;
  const kNS = (m.C - (m.N + m.S) / 2) / R2;
  return { c: m.C, a: (m.L - m.O) / (2 * m.R), b: (m.N - m.S) / (2 * m.R), k: (kLO + kNS) / 2, R: m.R, kLO, kNS };
}

// Caminho inverso (para quem digita as letras): as 5 alturas que essa fórmula daria
function medicoesDasLetras(p) {
  const g = (x, y) => p.c + p.a * x + p.b * y - p.k * (x * x + y * y);
  return { C: g(0, 0), N: g(0, p.R), S: g(0, -p.R), L: g(p.R, 0), O: g(-p.R, 0), R: p.R };
}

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
