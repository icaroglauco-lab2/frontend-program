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

#### Como ler os termos do código

**Módulo, função e método.** Cada arquivo JavaScript do tutorial é um módulo. `export` disponibiliza um nome e `import` permite usá-lo em outro arquivo. Uma função é um bloco de código que pode ser chamado. Em `addTask(draft)`, `draft` é o parâmetro que recebe o objeto enviado na chamada. Um método é uma função acessada por meio de um objeto. Em `view.present(tasks)`, `view` é a lista montada e `present` é o método que atualiza suas linhas com as tarefas recebidas.

**Classe, instância e Web Component.** `class TaskItem extends HTMLElement` define como um elemento de tarefa se comporta. `extends HTMLElement` dá à classe as operações de um elemento HTML. Depois de registrar `task-item` com `customElements.define()`, cada `document.createElement('task-item')` cria uma instância, ou seja, uma linha concreta. Dentro da classe, `this` aponta para essa linha e `#title` é um campo privado dela. O navegador chama `connectedCallback()` quando o elemento entra na página. Nesse momento, o componente pode anexar seus controles ao DOM, a estrutura de elementos que o navegador mantém para a página.

**Valor, variável e propriedade.** Em `let state = initial`, `initial` é o valor de partida e `state` é a variável que guarda o valor atual. `let` permite atribuir um novo valor a `state`. `const` mantém o vínculo com o valor atribuído, como em `const view = document.createElement('task-list')`. Ainda é possível atualizar o elemento por meio desse nome. Em `task.title`, o ponto acessa a propriedade `title` do objeto `task`.

**Gerador, iterador, `yield` e `.next()`.** `function*` declara uma função geradora. Ao chamar `stateIterator(false)`, você recebe um iterador, e o corpo da função começa a rodar no primeiro `.next()`. O `yield` pausa a execução e entrega um valor. `.next()` devolve um objeto com `value`, o valor entregue, e `done`, que indica se a função terminou. Em `program.js`, o primeiro `yield` entrega a API. No filtro, cada `yield` entrega o valor visual atual.

**Função de seta e reducer.** Em `open => !open`, `open` é o parâmetro e `!open` é o resultado devolvido pela função. O operador `!` inverte um booleano. Enviada como argumento em `.next(open => !open)`, a função é usada como reducer. Ela recebe o valor atual e calcula o próximo. O iterador guarda esse resultado, e o componente o usa para mostrar ou ocultar linhas.

**Evento, conteúdo e operação.** `new CustomEvent('task:add', { detail, bubbles: true })` cria um aviso com nome e dados. `detail` carrega os campos do formulário, `dispatchEvent()` emite o aviso e `bubbles: true` permite que ele chegue aos elementos ancestrais. `addEventListener()` conecta esse aviso a uma função que o recebe. No tutorial, essa função lê `event.detail` e chama `addTask()`, que valida os dados, acrescenta a tarefa e pede à lista para se atualizar com `view.present(tasks)`.

Compare duas ações antes de escrever o código. “Só pendentes” muda o que a lista exibe, então o fluxo fica em `components.js` e usa o iterador de `state.js`. “Adicionar tarefa” altera os dados da aplicação, então o pedido sai do formulário como evento e passa por `program.js` antes de voltar para a tela.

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

### 2. Escreva o iterador — `state.js`

**Entregue o primeiro valor.** No passo 3, `TaskList` vai chamar `stateIterator(false)` para começar com “Só pendentes” desligado. Prepare esse iterador agora. Na primeira versão de `state.js`, `yield initial` entrega o valor inicial ao primeiro `.next().value`.

```js
export function* stateIterator(initial) {
  yield initial;
}
```

**Receba uma mudança.** Substitua `yield initial` pelas três linhas abaixo. A primeira chamada ainda entrega o valor inicial e pausa no primeiro `yield`. A segunda, `.next(open => !open)`, retoma a função e entrega o argumento na variável `reduce`. A última linha publica o resultado da mudança.

```js
let state = initial;
const reduce = yield state;
yield reduce(state);
```

**Repita o ciclo.** Para aceitar o terceiro clique e os próximos, mantenha `state` fora do laço e repita a pausa e a transição em `while (true)`. Este é o arquivo completo de `state.js`.

```js
export function* stateIterator(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
```

No trecho a seguir, acompanhe o valor do filtro a cada chamada.

```js
const filter = stateIterator(false);
filter.next().value;              // false, o filtro começa desligado
filter.next(open => !open).value; // true, agora mostra só as pendentes
filter.next(open => !open).value; // false, volta a mostrar todas
```

A função `open => !open` é o reducer neste exemplo. Ela descreve a mudança. O iterador guarda o resultado para o próximo clique. [Iterador no repositório](src/js/state.js)

### 3. Monte os elementos — `components.js`

**Primeiro, uma linha de tarefa.** Crie `TaskItem` estendendo `HTMLElement`. Adicione os elementos de título, situação e instruções. Em `connectedCallback()`, insira-os no DOM. Em `present(task)`, use os dados recebidos para preencher a linha.

```js
this.#title.textContent = task.title;
this.#status.textContent = task.done ? 'Concluída' : 'Pendente';
```

Acrescente os botões. “Ver instruções” usa o iterador do passo 2 para abrir e fechar o texto da linha. “Concluir” emite `task:toggle` com o ID da tarefa. No passo 4, o programa recebe esse pedido.

**Depois, a lista.** Crie `TaskList` e guarde cada linha num `Map` pelo ID. Em `present(tasks)`, crie um `task-item` para cada ID novo e atualize os elementos que já existem. Ligue “Só pendentes” ao iterador. O filtro usa `element.hidden` para ocultar uma linha, então as instruções que ela tinha abertas continuam abertas quando ela volta.

**Por fim, o formulário.** Em `TaskList`, crie o formulário com os campos `title` e `note`. No evento `submit`, use `preventDefault()` para manter a página aberta e `FormData` para ler os campos. Envie os valores ao programa em `detail`.

```js
this.dispatchEvent(new CustomEvent(TASK_ADD, {
  bubbles: true,
  detail: { title: data.get('title'), note: data.get('note') },
}));
```

Acrescente `reportAdd()` para mostrar a confirmação ou o erro e limpar o formulário após uma inclusão bem-sucedida. Confira onde cada trecho entra no arquivo completo.

<details>
<summary>Ver components.js completo</summary>

```js
import { stateIterator } from './state.js';

export const TASK_TOGGLE = 'task:toggle';
export const TASK_ADD = 'task:add';

export class TaskItem extends HTMLElement {
  #task;
  #instructions = stateIterator(false);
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
  #filter = stateIterator(false);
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

**Prepare a montagem.** Importe as classes e as constantes dos eventos. Dentro de `function* program(mount)`, registre os elementos com `customElements.define()`. Em seguida, crie a lista e as duas tarefas iniciais.

**Implemente as operações.** Em `addTask()`, valide o título, crie o ID, acrescente a tarefa como pendente e chame `view.present(tasks)`. Em `toggleTask()`, localize a tarefa pelo ID, inverta `done` e reapresente a lista.

**Conecte os eventos.** Registre `onAdd` e `onToggle` na lista. Ao receber `task:add`, `onAdd` confere a origem do evento, passa `event.detail` para `addTask()` e entrega o resultado ao formulário.

```js
function onAdd(event) {
  if (!(event instanceof CustomEvent) || event.target !== view) return;
  view.reportAdd(addTask(event.detail));
}
```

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

Com Node.js 22.18 ou superior, rode na raiz do repositório:

```sh
npm ci
npm run dev
```

O Vite serve JavaScript em `/` e TypeScript Lite em `/lite/`. Use `npm run example:state` para acompanhar o iterador no terminal. Use `npm run build` e `npm run preview` para executar a compilação de produção.

## Origem

O Lumira separa a composição da interface, os componentes e as regras do programa. Nele, `src/program.ts` exporta uma fábrica e `programGenerator()` coordena a montagem no laboratório. As versões deste repositório colocam `function* program()` no módulo do programa para mostrar a montagem a partir do primeiro `yield`. [Fábrica do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/program.ts#L23) · [Gerador de montagem do Lumira](https://github.com/icaroglauco-lab2/lumira-frontend-cognoscere/blob/2a7595f160fbe61f9ae296b2a867e1609ef333b3/src/componenting-demo-lab.ts#L965)
