# Frontend Program

Frontend Program é uma arquitetura para organizar aplicações JavaScript com Web Components. Cada componente administra o estado da própria interface. O programa coordena as regras da aplicação, os dados compartilhados e o ciclo de vida. O navegador fornece os elementos HTML e os eventos que conectam essas partes.

## Como o framework se organiza

| Módulo | Responsabilidade |
| --- | --- |
| [`main.js`](src/js/main.js) | Encontra o elemento de montagem, carrega os estilos e inicializa o programa uma vez. |
| [`program.js`](src/js/program.js) | Monta os componentes, conecta os eventos, valida as operações e é dono dos dados da aplicação. Expõe uma API com operações nomeadas. |
| [`components.js`](src/js/components.js) | Define classes que estendem `HTMLElement`. Cada componente cria seus elementos, renderiza os dados recebidos e mantém seu estado de interface. |
| [`state.js`](src/js/state.js) | Define o gerador que recebe uma função de transição e devolve o estado atualizado. |

## Duas funções para `.next()`

### Inicializar o programa

```js
const first = program(mount).next();
if (first.done) throw new Error('O programa não entregou a API.');

export const app = first.value;
```

Chamar `program(mount)` cria o iterador. O primeiro `.next()` executa o corpo de `function* program` até o primeiro `yield`. Nesse intervalo, o programa monta a interface e registra os eventos. O valor entregue é a API da aplicação. Daí em diante, quem usa a API chama seus métodos pelo nome. Ao desmontar, `destroy()` remove o componente e os listeners que o programa registrou. [Inicialização](src/js/main.js) · [Ciclo de vida](src/js/program.js)

### Transicionar o estado de um componente

```js
export function* stateIterator(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
```

Cada componente com estado cria um iterador próprio e consome `.next().value` para obter o estado inicial. Na chamada seguinte, `.next(reducer)` envia uma função para o `yield` que estava pausado. O gerador chama essa função com o estado atual e devolve o resultado no próximo `yield`. Um reducer representa uma transição. Ele recebe o estado anterior e retorna um novo estado sem alterar o objeto recebido. O componente usa esse resultado para atualizar o DOM. [Gerador de estado](src/js/state.js) · [Uso em um HTMLElement](src/js/components.js)

## Onde colocar o estado

- **No componente**, guarde valores ligados àquela instância, como a expansão de um painel ou o texto que a pessoa ainda está digitando. O `HTMLElement` transforma esse estado em elementos, textos e atributos HTML.
- **No programa**, guarde os dados que precisam valer para a aplicação inteira, como registros, regras de validação e resultados de operações. Quando um componente precisa exibir esses dados, o programa entrega uma projeção com os campos necessários para aquela tela.
- **No armazenamento escolhido pela aplicação**, guarde o que precisa sobreviver à recarga. O programa coordena a leitura e a gravação, de acordo com o contrato do projeto.

A mesma interface pode combinar os dois tipos de estado. Um painel pode continuar aberto enquanto os registros que ele exibe mudam. O componente decide se o painel está aberto, e o programa decide quais registros mostrar. [Contrato do programa](PROGRAM.md) · [Skill frontend-program](SKILL.md)

## Como os componentes pedem uma operação

```text
Pessoa → HTMLElement → CustomEvent → programa → dados para renderizar → HTMLElement
```

Quando a pessoa pede uma operação da aplicação, o componente emite um `CustomEvent` com um nome e um `detail` que descrevem a intenção. Com `bubbles: true`, o evento chega ao nó de montagem. O programa confere a origem e o conteúdo, aplica a regra e devolve os dados ou a mensagem para o componente renderizar. Uma ação que só muda a interface pode seguir diretamente pelo iterador da instância. [Eventos emitidos](src/js/components.js) · [Recepção e validação](src/js/program.js)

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
