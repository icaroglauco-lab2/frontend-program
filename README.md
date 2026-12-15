# Frontend Program

Frontend Program é uma arquitetura para organizar aplicações JavaScript com Web Components. O estado tem três escopos. O programa administra dados e operações da aplicação. O módulo de componentes coordena o estado visual compartilhado por uma área. Cada componente administra o estado da própria instância.

## Como o framework se organiza

| Módulo | Responsabilidade |
| --- | --- |
| [`main.js`](src/js/main.js) | Encontra o elemento de montagem, carrega os estilos e inicializa o programa uma vez. |
| [`program.js`](src/js/program.js) | Monta os componentes, conecta os eventos, valida as operações e é dono dos dados da aplicação. Expõe uma API com operações nomeadas. |
| [`components.js`](src/js/components.js) | Define os `HTMLElement` e coordena o estado visual de alto nível. Cada instância mantém o estado específico de sua interação. |
| [`state.js`](src/js/state.js) | Define o gerador que recebe uma função de transição e devolve o estado atualizado. |

## Duas funções para `.next()`

### Inicializar o programa

```js
const first = program(mount).next();
if (first.done) throw new Error('O programa não entregou a API.');

export const app = first.value;
```

Chamar `program(mount)` cria o iterador. O primeiro `.next()` executa o corpo de `function* program` até o primeiro `yield`. Nesse intervalo, o programa monta a interface e registra os eventos. O valor entregue é a API da aplicação. Daí em diante, quem usa a API chama seus métodos pelo nome. Ao desmontar, `destroy()` remove o componente e os listeners que o programa registrou. [Inicialização](src/js/main.js) · [Ciclo de vida](src/js/program.js)

### Transicionar o estado visual

```js
export function* stateIterator(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
```

O grupo de componentes e cada componente que tem estado próprio podem usar o mesmo gerador com iteradores separados. A primeira chamada a `.next().value` entrega o estado inicial. A chamada seguinte, `.next(reducer)`, retoma o `yield` com uma função que recebe o estado atual. O próximo `yield` devolve o estado produzido pelo reducer, e o dono desse estado atualiza a interface. [Gerador de estado](src/js/state.js) · [Iteradores de grupo e de instância](src/js/components.js)

## Onde colocar o estado

| Escopo | Onde fica | Quando usar |
| --- | --- | --- |
| Global da aplicação | `program` | Dados e resultados que precisam ser consistentes em toda a aplicação. O programa é a fonte do total do contador. |
| Alto nível da interface | `components` | Estado visual que coordena um grupo de elementos ou componentes. No contador, a visibilidade da regra sincroniza o botão e o painel. O estado pertence àquela área da interface. |
| Específico do componente | A própria instância de `HTMLElement`, em `components` | Estado de uma interação local. O painel de regras controla a expansão dos próprios detalhes. Duas instâncias podem ter expansões diferentes. |

Para decidir quem deve guardar um valor, identifique quem precisa dele e por quanto tempo. Uma regra de negócio pode exigir os mesmos dados em várias telas. Uma seleção que coordena só uma área da interface pode ficar na composição daquela área. Uma interação isolada pode ficar na instância que a renderiza. A persistência é uma decisão separada. Quando o projeto precisa guardar dados após recarga, o programa coordena leitura e gravação. [Contrato do programa](PROGRAM.md) · [Skill frontend-program](SKILL.md)

## Como os componentes pedem uma operação

```text
Pessoa → HTMLElement → CustomEvent → programa → dados para renderizar → HTMLElement
```

Quando a pessoa pede uma operação da aplicação, o componente emite um `CustomEvent` com um nome e um `detail` que descrevem a intenção. Com `bubbles: true`, o evento chega ao nó de montagem. O programa confere a origem e o conteúdo, aplica a regra e devolve os dados ou a mensagem para o componente renderizar. Uma ação visual é tratada no escopo que ela afeta, pelo grupo ou pela instância. [Eventos emitidos](src/js/components.js) · [Recepção e validação](src/js/program.js)

## Exemplos executáveis

- [JavaScript · Versão principal](https://icaroglauco-lab2.github.io/frontend-program/)
- [TypeScript Lite · Versão secundária com contratos tipados](https://icaroglauco-lab2.github.io/frontend-program/lite/)

Execute os comandos na raiz do repositório com Node.js 22.18 ou superior.

```sh
npm ci
npm run dev
```

O Vite serve JavaScript em `/` e TypeScript Lite em `/lite/`. Para acompanhar só o iterador de estado, execute `npm run example:state` ou `npm run example:state:lite`. Para conferir a compilação de produção, use `npm run build` e `npm run preview`.

## Origem

O Lumira usa o mesmo princípio de separar componentes, estado e regras. Nele, `src/program.ts` exporta uma fábrica comum e `programGenerator()` coordena a montagem no laboratório. As versões deste repositório colocam `function* program()` no módulo do programa para tornar esse ciclo visível. [Fábrica do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/program.ts#L23) · [Gerador de montagem do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/componenting-demo-lab.ts#L965)
