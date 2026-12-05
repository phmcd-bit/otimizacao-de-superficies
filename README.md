# Otimização de superfícies — TopoCalc

Aplicação web que representa um terreno irregular como uma função de duas variáveis, analisa sua inclinação com derivadas parciais e gradiente, encontra pontos críticos e otimiza o nivelamento do terreno com multiplicadores de Lagrange.

Projeto da disciplina de **Cálculo II** (Cálculo Diferencial de Várias Variáveis).

![Superfície do terreno](figuras/superficie3d.png)

## Como rodar

**Online:** https://phmcd-bit.github.io/otimizacao-de-superficies/

Abra o arquivo `index.html` no navegador (dois cliques). Não precisa de instalação nem de internet: a biblioteca de gráficos [Plotly](https://plotly.com/javascript/) está incluída em `lib/`.

## O modelo

O lote é o quadrado D = [−50, 50] × [−50, 50] (metros) e a altura do terreno é

```
f(x, y) = 100 + 8·exp(−[(x−15)² + (y−18)²]/400)
              − 5·exp(−[(x+18)² + (y+15)²]/300)
              + 4·exp(−[(x+22)² + (y−28)²]/250)
```

Cada termo exponencial é uma feição do relevo: coeficiente positivo gera um morro, negativo gera uma depressão. Os parâmetros podem ser editados na própria aplicação.

## Conteúdos de Cálculo II aplicados

| Conteúdo | Uso no projeto |
| --- | --- |
| Funções de várias variáveis | Terreno z = f(x, y), domínio (lote), imagem [95,04; 108,01] m, curvas de nível (mapa topográfico) |
| Limites e continuidade | f contínua em D fechado e limitado → Teorema de Weierstrass garante máximo e mínimo globais |
| Derivadas parciais e de ordem superior | Inclinação nas direções x e y; Hessiana; Clairaut (f_xy = f_yx) |
| Regra da cadeia | Derivadas dos termos exponenciais; caminho da água: dz/dt = ∇f · r′(t) = −\|∇f\|² ≤ 0 |
| Gradiente e derivada direcional | Declividade = \|∇f\| × 100%, direção de maior subida, D_u f = ∇f · u |
| Diferenciabilidade e plano tangente | Aproximação linear local; base do método de Newton |
| Máximos e mínimos | Pontos críticos via Newton, teste D = f_xx·f_yy − f_xy², comparação com a fronteira |
| Multiplicadores de Lagrange | Plataforma de nivelamento com inclinação máxima de 2% |

## Otimização do nivelamento

A plataforma p(x, y) = ax + by + c minimiza o erro quadrático E(a, b, c) = Σ[f(xₖ, yₖ) − p(xₖ, yₖ)]² sobre uma malha de 400 pontos (células de 5 m × 5 m).

1. **Plataforma horizontal:** c = média das cotas = 100,82 m.
2. **Local mais plano:** janela de 20 m × 20 m com menor declividade média.
3. **Plataforma inclinada com caimento máximo (detalhada):** o plano livre de mínimos quadrados tem 4,39% de inclinação, acima do limite de 2%. Pela condição de Lagrange ∇E = λ∇g, com g(a, b) = a² + b² = m², o ótimo é (a, b) = m·(a*, b*)/|(a*, b*)| = (0,00891; 0,01791).

| Plataforma | Inclinação | Corte = aterro (m³) |
| --- | --- | --- |
| Horizontal | 0% | 8.444 |
| Inclinada livre | 4,39% | 7.008 |
| Com restrição (Lagrange) | 2,00% | 7.120 |

A plataforma com restrição movimenta 1.324 m³ a menos que a horizontal e respeita o caimento de 2% para drenagem (critério de projeto adotado).

## Estrutura

```
index.html                 página da aplicação
css/estilo.css             visual
js/terreno.js              f(x, y), gradiente e Hessiana
js/analise.js              Newton, teste da 2ª derivada, extremos globais,
                           plano tangente, derivada direcional, caminho da água
js/otimizacao.js           plataformas horizontal, livre e com restrição (Lagrange)
js/interface.js            gráficos e painéis
lib/plotly.min.js          biblioteca de gráficos (licença MIT)
figuras/                   figuras usadas na apresentação
scripts/gerar_figuras.py   gera as figuras: python gerar_figuras.py <pasta-de-saída>
```
