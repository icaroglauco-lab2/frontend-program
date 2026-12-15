# Frontend Program

Arquitetura de referência em JavaScript com Web Components. O estado de interação usa um iterador gerador. Os métodos da API aplicam as regras da aplicação. O exemplo também tem uma versão secundária em TypeScript Lite.

## Experimente

- [JavaScript · Contador com explicação passo a passo](https://icaroglauco-lab2.github.io/frontend-program/)
- [TypeScript Lite · Contador com contratos tipados](https://icaroglauco-lab2.github.io/frontend-program/lite/)

Com Node.js 22.18 ou superior, na raiz do repositório:

```sh
npm ci
npm run example:state
npm run example:state:lite
npm run dev
```

Os comandos de terminal imprimem os estados de um painel antes e depois de dois reducers. No endereço do Vite, `/` abre o contador em JavaScript e `/lite/` abre a versão em TypeScript. Os dois contadores permitem adicionar e remover unidades, abrir a regra e testar os limites.

```sh
npm run build
npm run preview
```

## Leia em ordem

| Arquivo | O que observar |
| --- | --- |
| [`examples/estado.js`](examples/estado.js) | A primeira chamada a `.next()` entrega o estado inicial. As seguintes aplicam o reducer que recebem. |
| [`src/js/components.js`](src/js/components.js) | O `HTMLElement` cria seu próprio iterador no construtor e emite um `CustomEvent` quando alguém usa os botões. |
| [`src/js/program.js`](src/js/program.js) | O primeiro `yield` publica a API. Os métodos `adjust`, `snapshot` e `destroy` são o contrato da aplicação. |
| [`src/js/main.js`](src/js/main.js) | O ponto de entrada resolve o nó de montagem e consome o primeiro `yield` uma vez. |
| [`src/main.ts`](src/main.ts) | O ponto de entrada da versão TypeScript Lite. |
| [`PROGRAM.md`](PROGRAM.md) | Contratos de estado, interação, ciclo de vida e verificação dos exemplos. |
| [`SKILL.md`](SKILL.md) | Versão portátil da skill `frontend-program`. |

Aqui, `.next()` é o método de um gerador JavaScript. A referência original é o Lumira. Nele, `src/program.ts` exporta uma fábrica comum e o gerador de montagem `programGenerator()` vive no laboratório. Estes exemplos definem `function* program()` no próprio módulo do programa para mostrar o ciclo de vida. [Fábrica do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/program.ts#L23) · [Gerador de montagem](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/componenting-demo-lab.ts#L965)
