# Frontend Program

Frontend Program é um padrão para montar aplicações JavaScript com Web Components, geradores e uma API de operações. Neste tutorial, você cria uma lista que permite adicionar tarefas, concluir itens, mostrar só as pendentes e abrir as instruções de cada tarefa.

## Tutorial · Crie uma aplicação do zero

- [Testar a lista de tarefas no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/tarefas/)
- [Ver o código completo da lista de tarefas](tarefas/)

### Arquitetura da lista de tarefas

A página começa em `index.html`, que oferece o lugar onde a lista será montada. `main.js` encontra esse lugar e chama `program(mount).next()`. O primeiro `yield` de `program.js` acontece depois que o programa registra os elementos, monta a lista, conecta os eventos e entrega a API com as operações disponíveis.

```text
index.html → main.js → program.js → TaskList → TaskItem
                           ↑           │
                           └─ eventos ─┘

components.js importa state.js para o filtro da lista e as instruções de cada linha.
```

Compare duas ações antes de escrever o código. “Só pendentes” muda o que a lista exibe, então o fluxo fica em `components.js` e usa `createComponentState()` de `state.js`. “Adicionar tarefa” altera os dados da aplicação, então o pedido sai do formulário como evento e passa por `program.js` antes de voltar para a tela.

Crie uma pasta vazia chamada `tarefas`. Adicione os cinco arquivos abaixo. Os módulos usam JavaScript nativo no navegador.

### 1. Crie a página — `index.html`

Comece pelo título e por um `<div id="app"></div>` vazio dentro de `<main>`. Abra a página para conferir o título. Depois, acrescente o `<script type="module">` no final do corpo. Ele liga a página ao `main.js`, que você completa no passo 5.

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tarefas</title>
  </head>
  <body>
    <main>
      <h1>Tarefas</h1>
      <div id="app"></div>
    </main>
    <script type="module" src="./main.js"></script>
  </body>
</html>
```

O **DOM** é a estrutura de elementos que o navegador cria a partir desse HTML. No passo 5, `document.getElementById('app')` encontra o elemento escrito aqui. O atributo `type="module"` permite que `main.js` importe funções de outros arquivos.

### 2. Crie o estado de interação — `state.js`

Antes de ligar o filtro à tela, construa a pequena máquina que guarda seu valor. Ela começa em `false` porque “Só pendentes” está desligado. O nome `createComponentState` diz para que a função serve nesta aplicação: criar estado de interação de um componente. O nome do mecanismo é outro: `function*` declara um **gerador**; quando chamado, ele devolve um **iterador**, que controla a execução pausada desse gerador.

**Entregue o primeiro valor.** Comece com a versão mínima. Chamar `createComponentState(false)` ainda não executa `yield`: o gerador só começa quando alguém chama `.next()`. Essa primeira chamada avança até `yield initial`, pausa ali e devolve um objeto. Seu `.value` contém `false`; `.done` é `false`, pois o gerador não terminou.

```js
export function* createComponentState(initial) {
  yield initial;
}
```

Veja cada papel isolado, sem depender ainda do componente:

```js
const filterState = createComponentState(false); // cria o iterador; o corpo ainda não rodou
const firstResult = filterState.next();           // roda até yield e pausa
console.log(firstResult.value);                   // false: filtro desligado
console.log(firstResult.done);                    // false: ainda há execução após a pausa
```

`export` torna a função disponível para outros módulos. `initial` é o parâmetro que recebe o argumento `false`. `yield` entrega um valor e suspende a execução naquele ponto; por isso a chamada seguinte pode continuar dali.

**Receba uma mudança.** Agora o gerador precisa receber uma regra para calcular o próximo valor. Em um gerador, o argumento de `.next(regra)` aparece como resultado da expressão `yield` onde a execução estava pausada. Por isso, a chamada seguinte retoma a função, atribui a regra a `reduce`, calcula o novo valor e o entrega em outro `yield`.

```js
export function* createComponentState(initial) {
  let state = initial;
  const reduce = yield state;
  yield reduce(state);
}
```

`let state` cria um nome cujo valor pode mudar. `const reduce` guarda a função recebida ao retomar o primeiro `yield`. `reduce(state)` chama essa função com o valor atual. A variável `state` fica entre as pausas: é assim que o iterador lembra o valor anterior.

**Repita o ciclo.** Um filtro pode ser clicado muitas vezes. O laço mantém o gerador disponível: cada volta entrega o estado atual e espera pela próxima função de transição. A atribuição `state = reduce(state)` guarda o resultado para o ciclo seguinte. Este é o arquivo completo de `state.js`.

```js
export function* createComponentState(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
```

Agora acompanhe a conversa entre o chamador e o gerador. A cada clique, `.next()` retoma o ponto de pausa, passa uma função que inverte o booleano e recebe de volta o novo valor em `.value`.

```js
const filterState = createComponentState(false);
filterState.next().value;                              // false: filtro desligado
filterState.next(onlyPending => !onlyPending).value; // true: mostrar só pendentes
filterState.next(onlyPending => !onlyPending).value; // false: mostrar todas
```

A expressão `onlyPending => !onlyPending` é uma **função de seta**: recebe o valor atual e devolve o oposto. Como recebe um estado e calcula o seguinte, ela atua como **reducer**. O componente guarda esse iterador e decide quando redesenhar a tela com o valor recebido. [Implementação JavaScript](src/js/state.js) · [Implementação TypeScript Lite](src/state.ts)

### 3. Monte os elementos — `components.js`

**Primeiro, uma linha de tarefa.** Comece pela classe `TaskItem` e pelo título. A classe define como cada linha se comporta. Com `extends HTMLElement`, cada instância da classe é um elemento HTML que pode ser inserido no DOM. O navegador chama `connectedCallback()` ao inserir essa instância na página.

```js
export class TaskItem extends HTMLElement {
  #title = document.createElement('h2');

  connectedCallback() {
    this.append(this.#title);
  }

  present(task) {
    this.#title.textContent = task.title;
  }
}
```

`#title` é um **campo privado** da classe. `this` aponta para a linha atual. `present(task)` é um **método**, uma função chamada por meio do elemento. Ele recebe a tarefa como parâmetro. Em `task.title`, o ponto acessa a propriedade `title` do objeto. Acrescente a situação ao método.

```js
this.#status.textContent = task.done ? 'Concluída' : 'Pendente';
```

Acrescente os botões. “Ver instruções” usa o iterador do passo 2 para abrir e fechar o texto da linha. “Concluir” emite `task:toggle` com o ID da tarefa. No passo 4, o programa recebe esse pedido.

**Depois, a lista.** Crie `TaskList` e guarde cada linha num `Map`. Um mapa associa uma chave a um valor. Aqui, a chave é o ID da tarefa e o valor contém o elemento já criado.

```js
let entry = this.#rows.get(task.id);
if (!entry) {
  entry = { element: document.createElement('task-item'), done: task.done };
  this.#rows.set(task.id, entry);
  this.append(entry.element);
}
```

Em `present(tasks)`, execute esse trecho para cada tarefa e use `entry.element.present(task)` para atualizar a linha. O filtro usa `element.hidden` para ocultar uma linha, então as instruções continuam abertas quando ela volta.

**Por fim, o formulário.** Em `TaskList`, crie o formulário com os campos `title` e `note`. No evento `submit`, use `preventDefault()` para manter a página aberta e `FormData` para ler os campos. Envie os valores ao programa em `detail`.

```js
this.dispatchEvent(new CustomEvent(TASK_ADD, {
  bubbles: true,
  detail: { title: data.get('title'), note: data.get('note') },
}));
```

`CustomEvent` cria um **evento** com o nome definido em `TASK_ADD`. O objeto `detail` carrega os campos do formulário. `dispatchEvent()` emite o evento, e `bubbles: true` permite que ele suba pelo DOM.

Acrescente `reportAdd()` para mostrar a confirmação ou o erro e limpar o formulário após uma inclusão bem-sucedida. Confira onde cada trecho entra no arquivo completo.

<details>
<summary>Ver components.js completo</summary>

```js
import { createComponentState } from './state.js';

export const TASK_TOGGLE = 'task:toggle';
export const TASK_ADD = 'task:add';

export class TaskItem extends HTMLElement {
  #task;
  #instructions = createComponentState(false);
  #title = document.createElement('h2');
  #status = document.createElement('p');
  #toggle = document.createElement('button');
  #details = document.createElement('button');
  #note = document.createElement('p');

  constructor() {
    super();
    this.#renderInstructions(this.#instructions.next().value);
    this.#details.addEventListener('click', () => {
      this.#renderInstructions(this.#instructions.next(open => !open).value);
    });
    this.#toggle.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent(TASK_TOGGLE, {
        bubbles: true,
        detail: { id: this.#task.id },
      }));
    });
  }

  connectedCallback() {
    this.append(this.#title, this.#status, this.#toggle, ' ', this.#details, this.#note);
  }

  present(task) {
    this.#task = task;
    this.#title.textContent = task.title;
    this.#status.textContent = task.done ? 'Concluída' : 'Pendente';
    this.#toggle.textContent = task.done ? 'Reabrir' : 'Concluir';
    this.#note.textContent = task.note || 'Sem instruções.';
  }

  #renderInstructions(open) {
    this.#details.textContent = open ? 'Ocultar instruções' : 'Ver instruções';
    this.#details.setAttribute('aria-expanded', String(open));
    this.#note.hidden = !open;
  }
}

export class TaskList extends HTMLElement {
  #form = document.createElement('form');
  #formStatus = document.createElement('p');
  #filter = createComponentState(false);
  #pendingOnly = this.#filter.next().value;
  #filterButton = document.createElement('button');
  #rows = new Map();

  constructor() {
    super();
    this.#form.innerHTML = `
      <p><label>Título <input name="title" required maxlength="120"></label></p>
      <p><label>Instruções (opcional) <input name="note" maxlength="300"></label></p>
      <button type="submit">Adicionar tarefa</button>
    `;
    this.#formStatus.setAttribute('role', 'status');
    this.#form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(this.#form);
      this.dispatchEvent(new CustomEvent(TASK_ADD, {
        bubbles: true,
        detail: { title: data.get('title'), note: data.get('note') },
      }));
    });
    this.#filterButton.textContent = 'Só pendentes';
    this.#filterButton.setAttribute('aria-pressed', 'false');
    this.#filterButton.addEventListener('click', () => {
      this.#pendingOnly = this.#filter.next(onlyPending => !onlyPending).value;
      this.#filterButton.setAttribute('aria-pressed', String(this.#pendingOnly));
      this.#applyFilter();
    });
  }

  connectedCallback() {
    this.prepend(this.#form, this.#formStatus, this.#filterButton);
  }

  reportAdd(added) {
    if (added) this.#form.reset();
    this.#formStatus.textContent = added
      ? 'Tarefa adicionada.'
      : 'Informe um título válido para adicionar a tarefa.';
  }

  present(tasks) {
    for (const task of tasks) {
      let entry = this.#rows.get(task.id);
      if (!entry) {
        entry = { element: document.createElement('task-item'), done: task.done };
        this.#rows.set(task.id, entry);
        this.append(entry.element);
      }
      entry.done = task.done;
      entry.element.present(task);
    }
    this.#applyFilter();
  }

  ownsItem(id, element) {
    return this.#rows.get(id)?.element === element;
  }

  #applyFilter() {
    for (const { element, done } of this.#rows.values()) {
      const hide = this.#pendingOnly && done;
      if (hide && element.contains(document.activeElement)) this.#filterButton.focus();
      element.hidden = hide;
    }
  }
}
```

</details>

### 4. Ligue os eventos às operações — `program.js`

**Prepare a montagem.** Cada arquivo JavaScript do tutorial é um **módulo**. Use `import` para trazer os nomes que `components.js` disponibiliza com `export`.

```js
import { TASK_ADD, TASK_TOGGLE, TaskItem, TaskList } from './components.js';
```

Dentro de `function* program(mount)`, registre os elementos e crie a lista. `customElements.define()` associa o nome HTML à classe. `document.createElement()` cria uma instância dessa classe. `const view` mantém a referência à lista, cujas linhas você pode atualizar depois.

```js
if (!customElements.get('task-item')) customElements.define('task-item', TaskItem);
if (!customElements.get('task-list')) customElements.define('task-list', TaskList);

const view = document.createElement('task-list');
```

**Implemente as operações.** Em `addTask()`, valide o título, crie o ID, acrescente a tarefa como pendente e chame `view.present(tasks)`. Em `toggleTask()`, localize a tarefa pelo ID, inverta `done` e reapresente a lista.

**Conecte os eventos.** `addEventListener()` associa um evento a uma função chamada quando ele é emitido. Ao receber `task:add`, `onAdd` confere a origem. `event.detail` contém os dados do formulário, que chegam como argumento a `addTask()`. `reportAdd()` devolve o resultado à tela.

```js
function onAdd(event) {
  if (!(event instanceof CustomEvent) || event.target !== view) return;
  view.reportAdd(addTask(event.detail));
}

view.addEventListener(TASK_ADD, onAdd);
```

Repita a ligação com `view.addEventListener(TASK_TOGGLE, onToggle)` para acompanhar os cliques nos botões de concluir.

Monte a lista em `mount` e use `yield` para disponibilizar as operações. Inclua `destroy()` para remover os listeners e desmontar a lista.

<details>
<summary>Ver program.js completo</summary>

```js
import { TASK_ADD, TASK_TOGGLE, TaskItem, TaskList } from './components.js';

export function* program(mount) {
  if (!customElements.get('task-item')) customElements.define('task-item', TaskItem);
  if (!customElements.get('task-list')) customElements.define('task-list', TaskList);

  const view = document.createElement('task-list');
  let tasks = [
    { id: 'texto', title: 'Revisar texto', note: 'Confira o título e os links.', done: false },
    { id: 'pagina', title: 'Preparar página', note: 'Abra a página no celular.', done: false },
  ];
  let nextId = 1;

  function addTask(draft) {
    const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
    const note = draft?.note ?? '';
    if (!title || title.length > 120 || typeof note !== 'string' || note.length > 300) return false;

    const task = { id: `tarefa-${nextId++}`, title, note: note.trim(), done: false };
    tasks = [...tasks, task];
    view.present(tasks);
    return true;
  }

  function toggleTask(id) {
    if (!tasks.some(task => task.id === id)) return;
    tasks = tasks.map(task => task.id === id ? { ...task, done: !task.done } : task);
    view.present(tasks);
  }

  function onToggle(event) {
    if (!(event instanceof CustomEvent)) return;
    const id = event.detail?.id;
    if (view.ownsItem(id, event.target)) toggleTask(id);
  }

  function onAdd(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    view.reportAdd(addTask(event.detail));
  }

  function destroy() {
    view.removeEventListener(TASK_ADD, onAdd);
    view.removeEventListener(TASK_TOGGLE, onToggle);
    view.remove();
  }

  view.addEventListener(TASK_TOGGLE, onToggle);
  view.addEventListener(TASK_ADD, onAdd);
  mount.append(view);
  view.present(tasks);
  yield Object.freeze({ addTask, toggleTask, destroy });
}
```

</details>

### 5. Inicialize o programa — `main.js`

Busque o `#app` criado no início. Chame `program(mount).next()` para executar a montagem até o `yield` que entrega a API. Exporte o valor recebido para uso por outros módulos.

```js
import { program } from './program.js';

const mount = document.getElementById('app');
if (!mount) throw new Error('Elemento #app ausente.');

const first = program(mount).next();
if (first.done) throw new Error('O programa não entregou a API.');
export const app = first.value;
```

### 6. Rode e experimente

Com Python instalado, execute na pasta `tarefas`:

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Abra [a aplicação local](http://127.0.0.1:4173/).

1. Em “Revisar texto”, clique em “Ver instruções”. Confira que “Preparar página” continua recolhida.
2. Clique em “Concluir” na primeira tarefa e ative “Só pendentes”. A primeira linha deve sumir.
3. Desative “Só pendentes”. A primeira tarefa deve voltar concluída e com as instruções abertas.
4. Clique em “Reabrir”. A tarefa deve voltar a aparecer quando “Só pendentes” estiver ativo.
5. Com “Só pendentes” ativo, preencha “Título” com “Publicar tutorial” e as instruções com “Conferir a lista no Pages”. Clique em “Adicionar tarefa”. A nova linha aparece como pendente, o formulário limpa os campos e a página confirma a inclusão.
6. Abra as instruções da nova tarefa. Depois, envie um título contendo só espaços. A página informa o erro e a lista mantém os mesmos itens.

Para adaptar a estrutura a outro projeto, comece pelas operações que sua aplicação precisa oferecer. Escreva essas operações no programa, ligue os botões por eventos e faça `present()` exibir os resultados. [Contrato do programa](PROGRAM.md) · [Skill frontend-program](SKILL.md)

## Exemplos no repositório

- [JavaScript · Versão principal](https://icaroglauco-lab2.github.io/frontend-program/)
- [TypeScript Lite · Versão secundária com contratos tipados](https://icaroglauco-lab2.github.io/frontend-program/lite/)
- [Aplicação completa · Estante de leitura](https://icaroglauco-lab2.github.io/frontend-program/examples/leituras/): adicione livros, filtre a lista e marque leituras concluídas. [Código-fonte](examples/leituras/)
- [Aplicação completa · Temporizador de foco](https://icaroglauco-lab2.github.io/frontend-program/examples/foco/): escolha uma duração, inicie, pause e reinicie a sessão. [Código-fonte](examples/foco/)

Cada exemplo contém sua própria página HTML, estilos, componentes, programa e ponto de entrada. A estante mostra operações sobre uma coleção; o temporizador demonstra ciclo de vida e operações controladas pelo programa. Os dois usam CSS próprio para mostrar como a mesma arquitetura pode receber identidades visuais diferentes.

[Guia da estrutura e do fluxo de cada exemplo](examples/README.md)

Com Node.js 22.18 ou superior, rode na raiz do repositório:

```sh
npm ci
npm run dev
```

O Vite serve JavaScript em `/` e TypeScript Lite em `/lite/`. Use `npm run build` e `npm run preview` para executar a compilação de produção.

## Origem

O Lumira separa a composição da interface, os componentes e as regras do programa. Nele, `src/program.ts` exporta uma fábrica e `programGenerator()` coordena a montagem no laboratório. As versões deste repositório colocam `function* program()` no módulo do programa para mostrar a montagem a partir do primeiro `yield`. [Fábrica do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/program.ts#L23) · [Gerador de montagem do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/componenting-demo-lab.ts#L965)
