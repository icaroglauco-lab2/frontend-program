# Frontend Program

Arquitetura de referência em JavaScript com Web Components. O estado de interação usa um iterador gerador. Os métodos da API aplicam as regras da aplicação. O exemplo também tem uma versão secundária em TypeScript Lite.

## Experimente

- [JavaScript · Contador interativo](https://icaroglauco-lab2.github.io/frontend-program/)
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

## Leitura guiada do código JavaScript

### 1. Siga o primeiro `.next()` em `main.js`

```js
const first = program(mount).next();
if (first.done) throw new Error('O programa não entregou a API.');

export const app = first.value;
```

`program(mount)` cria o gerador. O primeiro `.next()` executa a montagem até o `yield` que entrega a API. A partir daí, o código pode chamar `app.adjust()`, `app.snapshot()` e `app.destroy()`. [Ponto de entrada](src/js/main.js) · [Montagem e API](src/js/program.js)

### 2. Leia a linha `const reduce = yield state` nos dois sentidos

```js
const reduce = yield state;
state = reduce(state);
```

No primeiro `.next()`, o gerador pausa em `yield state` e entrega `{ expanded: false }`. Na chamada seguinte, `.next(reducer)` retoma essa mesma linha. O argumento vira o valor de `reduce`. O gerador aplica a função e chega ao próximo `yield`, que entrega o estado atualizado. No exemplo de terminal, acompanhe `false → true → false` em três chamadas. [Gerador de estado](src/js/state.js) · [Exemplo de terminal](examples/estado.js)

### 3. Acompanhe o clique em “Mostrar regra”

```js
const next = this.#state.next(current => ({ ...current, expanded: !current.expanded })).value;
this.#renderRule(next.expanded);
```

Em `components.js`, o reducer cria um objeto novo e inverte `expanded`. O valor devolvido ajusta o texto do botão, `aria-expanded` e a visibilidade da regra. Cada instância do `HTMLElement` tem seu próprio iterador. [Componente](src/js/components.js)

### 4. Acompanhe o clique em “Adicionar unidade”

```js
this.dispatchEvent(new CustomEvent(COUNTER_ADJUST, {
  detail: { delta },
  bubbles: true,
}));
```

O evento `counter:adjust` sobe até o nó de montagem. Em `program.js`, `handleAdjust` confere a origem e o valor de `delta` antes de chamar `adjust`. Com o total em cinco, adicionar mais uma unidade mantém o total e envia a mensagem “O máximo é 5.” à tela. Se a regra estiver aberta, continua aberta, pois `view.present()` atualiza o total e a mensagem sem alterar `expanded`. [Emissão do evento](src/js/components.js) · [Validação e regra do contador](src/js/program.js)

Para comparar os contratos tipados, comece pelo [ponto de entrada TypeScript Lite](src/main.ts). O [contrato do programa](PROGRAM.md) e a [skill portátil](SKILL.md) registram as responsabilidades dos módulos.

Aqui, `.next()` é o método de um gerador JavaScript. A referência original é o Lumira. Nele, `src/program.ts` exporta uma fábrica comum e o gerador de montagem `programGenerator()` vive no laboratório. Estes exemplos definem `function* program()` no próprio módulo do programa para mostrar o ciclo de vida. [Fábrica do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/program.ts#L23) · [Gerador de montagem](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/componenting-demo-lab.ts#L965)
