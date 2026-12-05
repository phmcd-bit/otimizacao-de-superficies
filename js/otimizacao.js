/* =============================================================
   MÓDULO 3 — OTIMIZAÇÃO DO NIVELAMENTO
   O terreno é "medido" numa malha de N pontos (x_k, y_k), centros
   de células de lado h (área ΔA = h²). Procuramos uma plataforma
   p(x, y) = a·x + b·y + c que minimize o erro quadrático

        E(a, b, c) = Σ_k [ f(x_k, y_k) − (a·x_k + b·y_k + c) ]²

   (quanto menor E, menos terra precisa ser movimentada).
   ============================================================= */

/* Malha de levantamento topográfico: centros das células */
function malhaAmostral(h = 5) {
  const pts = [];
  for (let x = DOMINIO.min + h / 2; x < DOMINIO.max; x += h) {
    for (let y = DOMINIO.min + h / 2; y < DOMINIO.max; y += h) {
      pts.push({ x, y, z: f(x, y) });
    }
  }
  return { pts, h, dA: h * h };
}

/* Somatórios usados nas equações normais */
function somatorios(malha) {
  const s = { N: 0, Sx: 0, Sy: 0, Sxx: 0, Syy: 0, Sxy: 0, Sf: 0, Sxf: 0, Syf: 0 };
  for (const { x, y, z } of malha.pts) {
    s.N++; s.Sx += x; s.Sy += y; s.Sxx += x * x; s.Syy += y * y; s.Sxy += x * y;
    s.Sf += z; s.Sxf += x * z; s.Syf += y * z;
  }
  return s;
}

/* Avalia uma plataforma: erro E e volumes de corte (terreno acima) e aterro (abaixo) */
function avaliarPlataforma(malha, a, b, c) {
  let E = 0, corte = 0, aterro = 0;
  for (const { x, y, z } of malha.pts) {
    const r = z - (a * x + b * y + c);
    E += r * r;
    if (r > 0) corte += r * malha.dA; else aterro += -r * malha.dA;
  }
  return { E, corte, aterro };
}

/* ---------- OPÇÃO 1: plataforma horizontal  p = c ----------
   E(c) = Σ (f_k − c)²  →  E'(c) = −2 Σ (f_k − c) = 0  →  c = média das alturas */
function plataformaHorizontal(malha) {
  const s = somatorios(malha);
  const c = s.Sf / s.N;
  return { nome: 'Horizontal', a: 0, b: 0, c, ...avaliarPlataforma(malha, 0, 0, c) };
}

/* ---------- OPÇÃO 2: plano inclinado livre (mínimos quadrados) ----------
   ∂E/∂a = ∂E/∂b = ∂E/∂c = 0  → sistema linear (equações normais):
     [Sxx Sxy Sx] [a]   [Sxf]
     [Sxy Syy Sy] [b] = [Syf]
     [Sx  Sy  N ] [c]   [Sf ]
   Na malha simétrica (Sx = Sy = Sxy = 0):  a = Sxf/Sxx,  b = Syf/Syy,  c = Sf/N */
function planoLivre(malha) {
  const s = somatorios(malha);
  const [a, b, c] = resolver3x3(
    [[s.Sxx, s.Sxy, s.Sx], [s.Sxy, s.Syy, s.Sy], [s.Sx, s.Sy, s.N]],
    [s.Sxf, s.Syf, s.Sf]
  );
  return { nome: 'Inclinado livre', a, b, c, s, ...avaliarPlataforma(malha, a, b, c) };
}

/* ---------- OPÇÃO 3 (DETALHADA): plano com inclinação máxima ----------
   Restrição de projeto: inclinação  √(a² + b²) ≤ m  (ex.: m = 2% para drenagem).
   • Se o plano livre já respeita o limite → ele é a resposta (ponto interior).
   • Senão o ótimo está na fronteira  g(a,b) = a² + b² = m²  → Lagrange:
       ∇E = λ ∇g  →  2S(a − a*) = 2λa,  2S(b − b*) = 2λb   (S = Sxx = Syy)
       → (a, b) = [S/(S − λ)]·(a*, b*)  e, impondo a² + b² = m²,
       (a, b) = m · (a*, b*) / |(a*, b*)|,   λ = S·(1 − |(a*, b*)|/m)
   A cota c continua sendo a média (∂E/∂c não depende da restrição). */
function planoComRestricao(malha, m) {
  const livre = planoLivre(malha);
  const s = livre.s;
  const inclLivre = Math.hypot(livre.a, livre.b);
  if (inclLivre <= m) {
    return { ...livre, nome: 'Inclinado com restrição', restricaoAtiva: false, lambda: 0, inclLivre, m };
  }
  const S = s.Sxx; // = Syy na malha quadrada simétrica
  const k = m / inclLivre;
  const a = k * livre.a, b = k * livre.b, c = livre.c;
  const lambda = S * (1 - inclLivre / m);
  return {
    nome: 'Inclinado com restrição', a, b, c, restricaoAtiva: true, lambda, inclLivre, m,
    aLivre: livre.a, bLivre: livre.b, S, ...avaliarPlataforma(malha, a, b, c),
  };
}

/* ---------- Localização da obra: região mais plana ----------
   Minimiza a declividade média |∇f| numa janela quadrada de lado L
   (busca em grade — visão geral, não detalhada). */
function melhorLocalObra(L = 20, passo = 2.5) {
  let melhor = null;
  const lim = DOMINIO.max - L / 2;
  for (let cx = -lim; cx <= lim + 1e-9; cx += passo) {
    for (let cy = -lim; cy <= lim + 1e-9; cy += passo) {
      let soma = 0, n = 0;
      for (let dx = -L / 2; dx <= L / 2 + 1e-9; dx += 2.5) {
        for (let dy = -L / 2; dy <= L / 2 + 1e-9; dy += 2.5) {
          const [gx, gy] = gradiente(cx + dx, cy + dy);
          soma += Math.hypot(gx, gy); n++;
        }
      }
      const media = 100 * soma / n;
      if (!melhor || media < melhor.declMedia) melhor = { x: cx, y: cy, L, declMedia: media };
    }
  }
  return melhor;
}

/* Eliminação de Gauss para sistema 3x3 */
function resolver3x3(M, v) {
  const A = M.map((linha, i) => [...linha, v[i]]);
  for (let i = 0; i < 3; i++) {
    let piv = i;
    for (let k = i + 1; k < 3; k++) if (Math.abs(A[k][i]) > Math.abs(A[piv][i])) piv = k;
    [A[i], A[piv]] = [A[piv], A[i]];
    for (let k = i + 1; k < 3; k++) {
      const fator = A[k][i] / A[i][i];
      for (let j = i; j < 4; j++) A[k][j] -= fator * A[i][j];
    }
  }
  const x = [0, 0, 0];
  for (let i = 2; i >= 0; i--) {
    let soma = A[i][3];
    for (let j = i + 1; j < 3; j++) soma -= A[i][j] * x[j];
    x[i] = soma / A[i][i];
  }
  return x;
}
