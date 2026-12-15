# Frontend Program

Frontend Program é um padrão para montar aplicações JavaScript com Web Components, geradores e uma API de operações. Neste tutorial, você cria uma lista que permite adicionar tarefas, concluir itens, mostrar só as pendentes e abrir as instruções de cada tarefa.

## Tutorial · Crie uma aplicação do zero

- [Testar a lista de tarefas no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/tarefas/)
- [Ver o código completo da lista de tarefas](tarefas/)

Crie uma pasta vazia chamada `tarefas`. Adicione os cinco arquivos abaixo. Os módulos usam JavaScript nativo no navegador.

### 1. Crie a página — `index.html`

O elemento `#app` recebe a aplicação. O navegador carrega `main.js` como módulo para que ele possa importar o restante do código.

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

Imagine o filtro “Só pendentes”. Ele começa desligado e muda a cada clique. O iterador guarda esse valor. Quem o usa pode ler o valor atual ou enviar uma função para mudá-lo.

```js
export function* stateIterator(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
```

- **`function* stateIterator(initial)`** define um gerador. Ao chamar `stateIterator(false)`, você recebe um iterador pronto para começar com `false`.
- **`let state = initial`** guarda o valor atual entre uma chamada e outra. **`while (true)`** repete o ciclo sempre que o iterador avança, com uma pausa em cada `yield`.
- **`const reduce = yield state`** faz duas coisas em momentos diferentes. Primeiro, `yield state` entrega o valor atual e pausa a função. Na chamada seguinte, o argumento passado a `.next(...)` chega à variável `reduce`.
- **`state = reduce(state)`** aplica a função recebida ao valor atual. Na próxima volta do laço, o `yield` entrega o valor atualizado.

```js
const filter = stateIterator(false);
filter.next().value;              // false, o filtro começa desligado
filter.next(open => !open).value; // true, agora mostra só as pendentes
filter.next(open => !open).value; // false, volta a mostrar todas
```

A função `open => !open` é o reducer neste exemplo. Ela descreve a mudança. O iterador guarda o resultado para o próximo clique. [Iterador no repositório](src/js/state.js)

### 3. Monte os elementos — `components.js`

`TaskItem` renderiza uma tarefa. Clicar em “Ver instruções” alterna o texto daquela linha. Clicar em “Concluir” emite `task:toggle` com o ID da tarefa para que o programa decida o que mudar.

`TaskList` compõe as linhas. O botão “Só pendentes” aplica o filtro aos elementos já montados. `present()` reaproveita cada elemento pelo ID. Assim, ocultar uma linha e mostrá-la novamente preserva as instruções que o visitante abriu.

O formulário também fica em `TaskList`. Ao enviar, `preventDefault()` mantém a página aberta e `FormData` coleta o título e as instruções. O componente emite `task:add` com esses valores em `detail`. Quando o programa chama `reportAdd()`, o componente exibe a confirmação ou o erro. O formulário só é limpo quando a tarefa entra na lista.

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

### 4. Ligue os eventos às operações — `program.js`

O programa registra os elementos com `customElements.define()` antes de montar a lista. Depois, conecta os eventos às operações `addTask()` e `toggleTask()`, também disponíveis na API.

Ao receber `task:add`, `onAdd()` confere a origem do evento e passa `event.detail` para `addTask()`. A operação valida o título, gera um ID, acrescenta a tarefa como pendente e chama `view.present(tasks)`. O componente reaproveita as linhas existentes e cria uma para o ID novo. Ao receber `task:toggle`, o programa valida a linha que enviou o evento e atualiza a tarefa correspondente.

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

### 5. Inicialize o programa — `main.js`

O primeiro `.next()` executa a montagem até o `yield` que entrega a API. O ponto de entrada guarda essa API para uso por código da aplicação.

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
