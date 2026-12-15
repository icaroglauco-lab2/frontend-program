# Frontend Program

Arquitetura de referência para frontends TypeScript com Web Components. O estado de interação usa um iterador gerador. As regras da aplicação ficam atrás de uma API com métodos nomeados.

## Experimente

[Abra o contador interativo no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/).

Com Node.js 22.18 ou superior, na raiz do repositório:

```sh
npm ci
npm run example:state
npm run dev
```

O primeiro exemplo imprime os estados de um painel antes e depois de dois reducers. Abra o endereço do Vite para o segundo exemplo, um contador com limite de cinco unidades. Adicione uma unidade, abra a regra e tente ultrapassar um limite. Abrir a regra muda o estado do componente. Adicionar uma unidade passa pela regra do programa.

```sh
npm run build
npm run preview
```

## Leia em ordem

| Arquivo | O que observar |
| --- | --- |
| [`examples/estado.ts`](examples/estado.ts) | A primeira chamada a `.next()` entrega o estado inicial. As seguintes aplicam o reducer que recebem. |
| [`src/components.ts`](src/components.ts) | O `HTMLElement` cria seu próprio iterador no construtor e emite um `CustomEvent` quando alguém usa os botões. |
| [`src/program.ts`](src/program.ts) | O primeiro `yield` publica a API. Os métodos `adjust`, `snapshot` e `destroy` são o contrato da aplicação. |
| [`src/main.ts`](src/main.ts) | O ponto de entrada resolve o nó de montagem e consome o primeiro `yield` uma vez. |
| [`PROGRAM.md`](PROGRAM.md) | Contratos de estado, interação, ciclo de vida e verificação dos exemplos. |
| [`SKILL.md`](SKILL.md) | Versão portátil da skill `frontend-program`. |

Aqui, `.next()` é o método de um gerador JavaScript. A referência original é o Lumira. Nele, `src/program.ts` exporta uma fábrica comum e o gerador de montagem `programGenerator()` vive no laboratório. Este repositório põe `function* program()` diretamente em `src/program.ts` para evidenciar o ciclo de vida. [Fábrica do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/program.ts#L23) · [Gerador de montagem](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/componenting-demo-lab.ts#L965)
