# Otimização de superfícies — TopoCalc

Aplicação web que representa um terreno como uma função de duas variáveis e usa Cálculo II para responder perguntas de obra: onde é mais alto e mais baixo, quão inclinado é cada ponto, onde construir e onde a água acumula.

Projeto da disciplina de **Cálculo II** (Cálculo Diferencial de Várias Variáveis).

![Superfície do terreno](figuras/superficie3d.png)

## Como rodar

**Online:** https://phmcd-bit.github.io/otimizacao-de-superficies/

Abra o arquivo `index.html` no navegador (dois cliques). Não precisa de instalação nem de internet: a biblioteca de gráficos [Plotly](https://plotly.com/javascript/) está incluída em `lib/`.

A aplicação funciona em **modo guiado**: 10 passos, na mesma ordem da apresentação. Use os botões ◀ ▶ ou as setas do teclado. No último passo, clique em qualquer ponto do mapa.

## O modelo

O lote é o quadrado D = [−40, 40] × [−40, 40] (metros) e a altura do terreno é

```
f(x, y) = 100 + 2·h(u) + 2·h(v),   h(t) = 3t − t³,   u = x/25,   v = y/25
```

É um polinômio, escolhido para que todas as contas saiam à mão. O terreno tem um morro em (25, 25) com 108 m, uma depressão em (−25, −25) com 92 m e duas selas com 100 m.

## Conteúdos de Cálculo II aplicados

| Conteúdo | Uso no projeto |
| --- | --- |
| Funções de várias variáveis | Terreno z = f(x, y), domínio (lote), imagem [92, 108] m, curvas de nível |
| Limites e continuidade | f é polinômio, logo contínua |
| Derivadas parciais e de ordem superior | f_x = (6/25)(1 − u²), f_y = (6/25)(1 − v²); f_xx = −12u/625; Clairaut-Schwarz |
| Regra da cadeia | Derivadas com du/dx = 1/25; Caso I na reta r(t) = (t, t): dz/dt = (12/25)(1 − t²/625) |
| Gradiente e derivada direcional | Declividade = \|∇f\| × 100% (33,9% na origem); D_u f = 0,24(cos θ + sen θ); água segue −∇f |
| Diferenciabilidade e plano tangente | z = 100 + 0,24x + 0,24y perto da origem (erro de 1 mm em (2, 1)) |
| Máximos e mínimos | Pontos críticos (±25, ±25) à mão, teste do Hessiano \|Hf\| = 144uv/625², extremos globais pela definição |
| Multiplicadores de Lagrange | Ponto mais alto e mais baixo da estrada y = x + 30 |

## Otimização

1. **Plataforma horizontal:** E(c) = Σ(fₖ − c)², E′(c) = 0, c = média = 100 m; corte = aterro = 10.798 m³.
2. **Onde construir:** nos pontos críticos o terreno é plano; o topo do morro é o melhor (a água escorre para fora).
3. **Estrada de acesso (detalhada):** máximo e mínimo de f sobre g(x, y) = y − x = 30. De ∇f = λ∇g, somando as duas equações sai u² + v² = 2; com v = u + 1,2, fica u² + 1,2u − 0,28 = 0, então u = 0,2 ou u = −1,4.

| Ponto | Origem | Altura (m) |
| --- | --- | --- |
| (5, 35) | Lagrange | 104,10: mais alto (caixa d'água) |
| (−35, −5) | Lagrange | 95,90: mais baixo (bueiro) |
| (−40, −10) | ponta da estrada | 96,32 |
| (10, 40) | ponta da estrada | 103,68 |

![Estrada e pontos de Lagrange](figuras/estrada.png)

## Estrutura

```
index.html                 página da aplicação (modo guiado)
css/estilo.css             visual
js/terreno.js              f(x, y), derivadas parciais e de 2ª ordem
js/analise.js              pontos críticos, teste do Hessiano, plano tangente,
                           derivada direcional, caminho da água
js/otimizacao.js           plataforma horizontal e Lagrange na estrada
js/interface.js            os 10 passos e os gráficos
lib/plotly.min.js          biblioteca de gráficos (licença MIT)
figuras/                   figuras usadas na apresentação
scripts/gerar_figuras.py   gera as figuras: python gerar_figuras.py <pasta-de-saída>
```
