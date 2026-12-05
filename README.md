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
| Limites e continuidade | f é composição de funções contínuas; derivadas parciais contínuas → diferenciável (Teorema 5) → contínua (Teorema 4) |
| Derivadas parciais e de ordem superior | Inclinação nas direções x e y; Hessiano; Clairaut-Schwarz (f_xy = f_yx) |
| Regra da cadeia | Derivadas dos termos exponenciais; Caso I num caminho reto: dz/dt = f_x·dx/dt + f_y·dy/dt |
| Gradiente e derivada direcional | Declividade = \|∇f\| × 100%, maior subida (∇f) e maior descida (−∇f, caminho da água), D_u f = ∇f · u |
| Diferenciabilidade e plano tangente | Aproximação linear local e plano tangente |
| Máximos e mínimos | Pontos críticos por busca numérica, teste do Hessiano \|Hf\| = f_xx·f_yy − f_xy², extremos globais pela definição; ponto crítico de E(a, b, c) no nivelamento |
| Multiplicadores de Lagrange | Plataforma de nivelamento com caimento fixado em 2% |

## Otimização do nivelamento

A plataforma p(x, y) = ax + by + c minimiza o erro quadrático E(a, b, c) = Σ[f(xₖ, yₖ) − p(xₖ, yₖ)]² sobre uma malha de 400 pontos (células de 5 m × 5 m).

1. **Plataforma horizontal:** c = média das cotas = 100,82 m.
2. **Local mais plano:** janela de 20 m × 20 m com menor declividade média.
3. **Plataforma com caimento fixado em 2% (detalhada):** o ponto crítico de E dá o plano livre, com 4,39% de inclinação. Com a restrição g(a, b) = a² + b² = m², a condição ∇E = λ∇g dá a = Σxf/(S − λ), b = Σyf/(S − λ) e S − λ = ±729.988. Dos dois candidatos, o de menor E é (a, b) = (0,00891; 0,01791).

| Plataforma | Inclinação | Corte = aterro (m³) |
| --- | --- | --- |
| Horizontal | 0% | 8.444 |
| Inclinada livre | 4,39% | 7.008 |
| Caimento 2% (Lagrange) | 2,00% | 7.120 |

A plataforma com caimento de 2% movimenta 1.324 m³ a menos que a horizontal e garante o escoamento da chuva (critério de projeto adotado).

## Estrutura

```
index.html                 página da aplicação
css/estilo.css             visual
js/terreno.js              f(x, y), gradiente e Hessiana
js/analise.js              busca de pontos críticos, teste do Hessiano, extremos globais,
                           plano tangente, derivada direcional, regra da cadeia, caminho da água
js/otimizacao.js           plataformas horizontal, livre e com caimento fixo (Lagrange)
js/interface.js            gráficos e painéis
lib/plotly.min.js          biblioteca de gráficos (licença MIT)
figuras/                   figuras usadas na apresentação
scripts/gerar_figuras.py   gera as figuras: python gerar_figuras.py <pasta-de-saída>
```
