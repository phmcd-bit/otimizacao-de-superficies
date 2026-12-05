/* =============================================================
   MÓDULO 3 — OTIMIZAÇÃO DO NIVELAMENTO
   O terreno é "medido" numa malha de N pontos (x_k, y_k), centros
   de células de lado h (área ΔA = h²). Procuramos uma plataforma
   p(x, y) = a·x + b·y + c que minimize a soma dos quadrados das
   diferenças entre o terreno e a plataforma:

        E(a, b, c) = Σ_k [ f(x_k, y_k) − (a·x_k + b·y_k + c) ]²

   (minimizar o quadrado evita sinais e raízes, como no exemplo
   do ponto mais próximo da origem na apostila de Máximos e Mínimos).
   A malha é simétrica em torno da origem: Σx = Σy = Σxy = 0.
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

/* Somatórios usados nas contas */
function somatorios(malha) {
  const s = { N: 0, Sxx: 0, Syy: 0, Sf: 0, Sxf: 0, Syf: 0 };
  for (const { x, y, z } of malha.pts) {
    s.N++; s.Sxx += x * x; s.Syy += y * y;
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

/* ---------- OPÇÃO 2: plano inclinado livre ----------
   ∂E/∂c = −2 Σ(f − ax − by − c) = 0  → (Σx = Σy = 0)  c = Σf / N
   ∂E/∂a = −2 Σ x(f − ax − by − c) = 0 → (Σx = Σxy = 0) a = Σxf / Σx²
   ∂E/∂b = −2 Σ y(f − ax − by − c) = 0 → (Σy = Σxy = 0) b = Σyf / Σy²
   Teste do Hessiano em E(a, b): E_aa = 2Σx², E_bb = 2Σy², E_ab = 2Σxy = 0
   → |H| = 4·Σx²·Σy² > 0 e E_aa > 0 → mínimo. */
function planoLivre(malha) {
  const s = somatorios(malha);
  const a = s.Sxf / s.Sxx, b = s.Syf / s.Syy, c = s.Sf / s.N;
  return {
    nome: 'Inclinada livre', a, b, c, s,
    Eaa: 2 * s.Sxx, Ebb: 2 * s.Syy, Eab: 0, detH: 4 * s.Sxx * s.Syy,
    ...avaliarPlataforma(malha, a, b, c),
  };
}

/* ---------- OPÇÃO 3 (DETALHADA): caimento fixado em m (Lagrange) ----------
   Minimizar E(a, b) sujeito a  g(a, b) = a² + b² = m²   (ex.: m = 2% para drenagem).
   ∇E = λ∇g:   2(S·a − Σxf) = 2λa   e   2(S·b − Σyf) = 2λb      (S = Σx² = Σy²)
            →  a = Σxf / (S − λ),     b = Σyf / (S − λ)
   Em a² + b² = m²:  (Σxf² + Σyf²) / (S − λ)² = m²  →  S − λ = ± √(Σxf² + Σyf²) / m
   Dois candidatos (sinais + e −). Comparamos E nos dois e ficamos com o menor. */
function planoComRestricao(malha, m) {
  const livre = planoLivre(malha);
  const s = livre.s, S = s.Sxx, c = livre.c;
  const R = Math.hypot(s.Sxf, s.Syf);
  const candidatos = [1, -1].map(sinal => {
    const K = sinal * R / m;          // K = S − λ
    const a = s.Sxf / K, b = s.Syf / K;
    return { sinal, lambda: S - K, a, b, ...avaliarPlataforma(malha, a, b, c) };
  });
  const escolhido = candidatos[0].E <= candidatos[1].E ? candidatos[0] : candidatos[1];
  return {
    nome: `Caimento ${(100 * m).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% (Lagrange)`,
    ...escolhido, c, m, S, R, candidatos, inclLivre: Math.hypot(livre.a, livre.b),
  };
}

/* ---------- Local mais plano para a obra (visão geral) ----------
   Janela quadrada de lado L com a menor declividade média |∇f| (busca em malha). */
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
