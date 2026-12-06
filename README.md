# Otimização de superfícies — TopoCalc

Aplicação web de **terraplanagem**: calcula quanta terra tirar (corte) e quanta colocar (aterro) para deixar um terreno plano numa altura h.

Projeto da disciplina de **Cálculo II**. Usa dois conteúdos: **máximos e mínimos** (ponto crítico e teste do Hessiano) e **multiplicadores de Lagrange**.

![Terreno em 3D](figuras/terreno3d.png)

## Como rodar

**Online:** https://phmcd-bit.github.io/otimizacao-de-superficies/

Ou abra o arquivo `index.html` no navegador (dois cliques). Não precisa de instalação nem de internet: a biblioteca de gráficos [Plotly](https://plotly.com/javascript/) está em `lib/`.

A aplicação é uma tela só:

- **Terreno:** digite c, a, b, k e R e clique em Calcular. O botão Exemplo volta ao terreno padrão.
- **Barra da altura:** muda a altura h da plataforma.
- **Três botões:** ponto mais alto, equilíbrio (tirar = colocar) e ponto mais baixo.
- **Volumes:** quanto tirar, quanto colocar e se sobra ou falta terra.
- **Como o Cálculo II entra:** mostra as contas.

## O modelo

```
f(x, y) = c + a·x + b·y − k·(x² + y²)      área: x² + y² ≤ R²
```

Exemplo usado na apresentação: c = 100, a = 0,06, b = 0,08, k = 0,002, R = 50.

**1. Ponto crítico (interior).** Dentro da área, todo máximo ou mínimo tem fx = fy = 0. fx = 0,06 − 0,004x = 0 → x = 15; fy = 0,08 − 0,004y = 0 → y = 20. f(15, 20) = 101,25 m. Hessiano: |Hf| = (−0,004)(−0,004) − 0² > 0 e fxx < 0 → máximo.

**2. Lagrange (borda x² + y² = 2500).** ∇f = λ∇g leva a y = 4x/3 e x = ±30. Candidatos: (30, 40) com 100 m e (−30, −40) com 90 m.

**3. Comparação.** Máximo global 101,25 m em (15, 20); mínimo global 90 m em (−30, −40).

![Lagrange na borda](figuras/lagrange.png)

**Para qualquer terreno digitado** f = c + a·x + b·y − k·(x² + y²): o ponto crítico é (a/(2k), b/(2k)), com |Hf| = 4k² > 0 (máximo se k > 0, mínimo se k < 0; só conta se estiver dentro do círculo); Lagrange dá os pontos ±R·(a, b)/√(a² + b²); o equilíbrio é a média das alturas.

**4. Volume.** A área é dividida em quadradinhos de 0,5 m (ΔA = 0,25 m²):

```
tirar   = Σ (f − h)·ΔA   onde f > h
colocar = Σ (h − f)·ΔA   onde f < h
```

Tirar = colocar quando h é a média das alturas (≈ 97,5 m).

| Altura h (m) | Tirar (m³) | Colocar (m³) |
| --- | --- | --- |
| 90 (mínimo) | 58.920 | 0 |
| ≈ 97,5 (equilíbrio) | 9.588 | 9.588 |
| 101,25 (máximo) | 0 | 29.471 |

![Corte e aterro nas três alturas](figuras/corte_aterro.png)

## Estrutura

```
index.html                 página da aplicação
css/estilo.css             visual
js/terreno.js              f(x, y) e derivadas
js/analise.js              ponto crítico, Hessiano, Lagrange, extremos globais
js/otimizacao.js           volumes de corte e aterro, altura de equilíbrio
js/interface.js            gráficos e controles
lib/plotly.min.js          biblioteca de gráficos (licença MIT)
figuras/                   figuras usadas na apresentação
scripts/gerar_figuras.py   gera as figuras: python gerar_figuras.py <pasta-de-saída>
```
