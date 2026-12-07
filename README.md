# Otimização de superfícies — Planagem

Aplicação web de **terraplanagem**: calcula quanta terra tirar (corte) e quanta colocar (aterro) para deixar um terreno plano numa altura h.

Projeto da disciplina de **Cálculo II**. Usa dois conteúdos: **máximos e mínimos** (ponto crítico e teste do Hessiano) e **multiplicadores de Lagrange**.

![Terreno em 3D](figuras/terreno3d.png)

## Por que isso importa na computação

- **O relevo vira dado:** drones, topografia e mapas digitais guardam o terreno no computador como uma função z = f(x, y).
- **Software de obra:** programas de terraplanagem calculam corte e aterro para orçar caminhões, máquinas e prazo.
- **Conta que só o computador faz:** o volume exige somar cerca de 31 mil quadradinhos e refazer tudo a cada nova altura.

O Cálculo diz **onde** estão o ponto mais alto e o mais baixo; o computador faz as contas repetitivas.

## Como rodar

**Online:** https://phmcd-bit.github.io/otimizacao-de-superficies/

Ou abra o arquivo `index.html` no navegador (dois cliques). Não precisa de instalação nem de internet: a biblioteca de gráficos [Plotly](https://plotly.com/javascript/) está em `lib/`.

A aplicação é uma tela só:

- **Terreno:** digite a altura do chão no centro e em 4 pontos da beirada (norte, sul, leste, oeste) e o raio, e clique em Calcular. O app calcula as letras c, a, b, k e mostra a conta de cada uma. O botão Exemplo volta ao terreno padrão; em Avançado dá para digitar as letras direto.
- **Barra da altura:** muda a altura h da plataforma.
- **Três botões:** ponto mais alto, equilíbrio (tirar = colocar) e ponto mais baixo.
- **Volumes:** quanto tirar, quanto colocar e se sobra ou falta terra.
- **Como o Cálculo II entra:** mostra as contas.

## O modelo

```
f(x, y) = c + a·x + b·y − k·(x² + y²)      área: x² + y² ≤ R²
```

Exemplo usado na apresentação: c = 100, a = 0,06, b = 0,08, k = 0,002, R = 50.

### De onde vêm as letras: 5 alturas medidas

O app pede a altura do centro C, em (0, 0), e de 4 pontos da beirada: leste L (R, 0), oeste O (−R, 0), norte N (0, R) e sul S (0, −R). Colocando cada ponto na fórmula:

| Letra | Conta | Por que funciona | No exemplo |
| --- | --- | --- | --- |
| c | c = C | em (0, 0) tudo que tem x ou y vira zero | 100 |
| a | a = (L − O) / (2R) | na subtração, c e o morro (k·R²) se cancelam | (98 − 92) / 100 = 0,06 |
| b | b = (N − S) / (2R) | a mesma conta na direção y | (99 − 91) / 100 = 0,08 |
| k | k = (C − média dos 4 lados) / R² | na média, a rampa se cancela e sobra c − k·R² | (100 − 95) / 2500 = 0,002 |

O R² aparece porque x² + y² é a distância ao centro ao quadrado (Pitágoras), que na beirada vale R². Se leste-oeste e norte-sul derem valores de k diferentes, o terreno não tem exatamente esse formato: o app usa a média e avisa que é uma aproximação.

| Letra | Significado |
| --- | --- |
| c | altura do centro: f(0, 0) = c |
| a, b | inclinação para o leste (x) e para o norte (y): fx(0, 0) = a, fy(0, 0) = b |
| k | curvatura: k > 0 é morro, k < 0 é bacia, k = 0 é rampa reta (fxx = fyy = −2k) |
| R | raio da área da obra, em metros |

A função é um modelo montado de duas peças: uma rampa (a·x + b·y), que sozinha seria um plano sem máximo nem mínimo, e um morro (−k(x² + y²)), que cria o topo. A área é um círculo porque a borda vira uma restrição só, x² + y² = R², e o Lagrange fica igual ao exercício de extremos de xy com x² + y² = 1; num retângulo seria preciso analisar 4 lados e 4 cantos.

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

## Do Cálculo para o código

| No Cálculo | No programa (`js/`) |
| --- | --- |
| 5 alturas medidas → c, a, b, k | `letrasDasMedicoes()` |
| f(x, y) = c + ax + by − k(x² + y²) | `f(x, y)` devolve a altura do ponto |
| fx = a − 2kx, fy = b − 2ky | `fx`, `fy` |
| fx = fy = 0 → (a/(2k), b/(2k)) e teste do \|Hf\| | `pontoCritico()` aplica a fórmula, classifica e confere se está no círculo |
| ∇f = λ∇g → dois pontos na borda | `candidatosLagrange()` calcula os pontos e λ |
| Comparar os valores de f | `extremosGlobais()` pega o maior e o menor |
| Σ (f − h)·ΔA | `volumes(h)` soma os quadradinhos num laço |

O programa não procura o máximo por tentativa: usa as fórmulas resolvidas à mão. Só a soma do volume é feita quadradinho por quadradinho.

## Estrutura

```
index.html                 página da aplicação
css/estilo.css             visual
js/terreno.js              medições → letras, f(x, y) e derivadas
js/analise.js              ponto crítico, Hessiano, Lagrange, extremos globais
js/otimizacao.js           volumes de corte e aterro, altura de equilíbrio
js/interface.js            gráficos e controles
lib/plotly.min.js          biblioteca de gráficos (licença MIT)
figuras/                   figuras usadas na apresentação
scripts/gerar_figuras.py   gera as figuras: python gerar_figuras.py <pasta-de-saída>
```

## Limitações e desdobramentos

**Limitações:** o terreno sai de só 5 alturas medidas; só aceita esse formato de função e área circular; o volume é aproximado por quadradinhos.

**Desdobramentos:** usar muito mais medições (drone ou topografia), aceitar lotes retangulares (Lagrange em cada lado) e calcular o volume exato com integral dupla.
