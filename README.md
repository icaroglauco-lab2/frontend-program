# Frontend Program

Frontend Program é um padrão para montar aplicações JavaScript com Web Components, geradores e uma API de operações. Neste tutorial, você cria uma lista que permite adicionar tarefas, concluir itens, mostrar só as pendentes e abrir as instruções de cada tarefa.

## Tutorial · Crie uma aplicação do zero

Para entender por que a estrutura separa interface, operações e montagem, leia [Motivação e filosofia da arquitetura](ARQUITETURA.md).

- [Testar a lista de tarefas no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/tarefas/)
- [Ver o código completo da lista de tarefas](tarefas/)

### Arquitetura da lista de tarefas

A página começa em `index.html`, que oferece o lugar onde a lista será montada. `main.js` encontra esse lugar e chama `program(mount).next()`. O primeiro `yield` de `program.js` acontece depois que o programa registra os elementos, monta a lista, conecta os eventos e entrega a API com as operações disponíveis.

```text
index.html → main.js → program.js → TaskList → TaskItem
                           ↑           │
                           └─ eventos ─┘

program.js importa state.js para atualizar a coleção de tarefas.
```

Compare duas ações antes de escrever o código. “Só pendentes” muda o que a lista exibe, então o fluxo fica em `components.js` e usa o estado nativo de `TaskList`. “Adicionar tarefa” altera os dados da aplicação, então o pedido sai do formulário como evento e passa por `program.js` antes de voltar para a tela.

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
    <template id="task-item-template">
      <h2></h2>
      <p data-status></p>
      <button type="button" data-toggle></button>
      <button type="button" data-details></button>
      <p data-note hidden></p>
    </template>
    <template id="task-list-template">
      <form>
        <p><label>Título <input name="title" required maxlength="120"></label></p>
        <p><label>Instruções (opcional) <input name="note" maxlength="300"></label></p>
        <button type="submit">Adicionar tarefa</button>
      </form>
      <p role="status"></p>
      <button type="button" aria-pressed="false">Só pendentes</button>
    </template>
    <script type="module" src="./main.js"></script>
  </body>
</html>
```

O **DOM** é a estrutura de elementos que o navegador cria a partir desse HTML. No passo 5, `document.getElementById('app')` encontra o elemento escrito aqui. O atributo `type="module"` permite que `main.js` importe funções de outros arquivos.

Um **template HTML** guarda a estrutura de um componente sem exibi-la na página. Aqui, `task-item-template` descreve uma linha e `task-list-template` descreve o formulário e o filtro. Cada instância clona `template.content` com `cloneNode(true)`, que copia também os elementos internos. Assim, duas tarefas podem partir do mesmo HTML e receber títulos, eventos e estados independentes.

### 2. Guarde a coleção no programa — `state.js`

Adicionar ou concluir uma tarefa altera a coleção usada pelo programa. Vamos dar a essa coleção um iterador que entrega os dados atuais e recebe uma função para calcular os próximos.

Comece com uma pausa. `function*` declara uma função geradora. Chamá-la cria um iterador. O corpo só começa a rodar no primeiro `.next()`, que avança até `yield` e entrega o valor em `.value`.

```js
export function* createTaskCollection(initial) {
  yield initial;
}
```

Para aceitar mudanças sucessivas, guarde a coleção em `state` e coloque a pausa dentro de um laço. Quando o programa chama `.next(reduce)`, a execução retoma no mesmo `yield`. O argumento vira o valor de `reduce`. A função calcula a próxima coleção, e a volta seguinte do laço a entrega. Este é o arquivo completo.

```js
export function* createTaskCollection(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
```

```js
const collection = createTaskCollection([]);
collection.next().value; // []
collection.next(tasks => [...tasks, { id: '1', title: 'Revisar texto', done: false }]).value;
```

A função de seta recebe a lista atual e devolve uma nova. Por isso, ela é chamada de **reducer**. O programa usa o resultado para atualizar a tela. A coleção guarda se a tarefa foi concluída. A decisão de mostrar só pendentes pertence ao elemento e será guardada separadamente no próximo passo.

### 3. Monte os elementos — `components.js`

**Primeiro, uma linha de tarefa.** Comece pela classe `TaskItem` e pelo título. A classe define como cada linha se comporta. Com `extends HTMLElement`, cada instância da classe é um elemento HTML que pode ser inserido no DOM. O navegador chama `connectedCallback()` ao inserir essa instância na página.

```js
export class TaskItem extends HTMLElement {
  #content = document.querySelector('#task-item-template').content.cloneNode(true);
  #title = this.#content.querySelector('h2');

  connectedCallback() {
    this.append(this.#content);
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

Acrescente os botões. “Ver instruções” abre e fecha o texto em uma só linha. O elemento guarda essa escolha em `this.attachInternals().states`, um conjunto de nomes de estado oferecido pelo navegador. “Concluir” emite `task:toggle` com o ID da tarefa. No passo 4, o programa recebe esse pedido.

Quando `present(task)` recebe uma tarefa, ele projeta a conclusão no estado nativo da linha. `add()` marca o estado, `delete()` desmarca e `has()` consulta. O componente usa o mesmo conjunto para guardar se as instruções estão abertas.

```js
#states = this.attachInternals().states;

get done() {
  return this.#states.has('done');
}

present(task) {
  if (task.done) this.#states.add('done');
  else this.#states.delete('done');
}
```

**Depois, a lista.** Crie `TaskList` e guarde cada linha num `Map`. Um mapa associa uma chave a um valor. Aqui, a chave é o ID da tarefa e o valor contém o elemento já criado. A lista guarda o filtro no seu próprio conjunto de estados nativos. Quando `pending-only` está ativo, consulta `element.done` para decidir quais linhas ocultar.

```js
let entry = this.#rows.get(task.id);
if (!entry) {
  entry = { element: document.createElement('task-item') };
  this.#rows.set(task.id, entry);
  this.append(entry.element);
}
```

Em `present(tasks)`, execute esse trecho para cada tarefa e use `entry.element.present(task)` para atualizar a linha. O filtro usa `element.hidden` para ocultar uma linha, então as instruções continuam abertas quando ela volta.

**Por fim, o formulário.** Em `TaskList`, copie `task-list-template` e encontre o formulário dentro da cópia. No evento `submit`, use `preventDefault()` para manter a página aberta e `FormData` para ler os campos `title` e `note`. Envie os valores ao programa em `detail`.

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
export const TASK_TOGGLE = 'task:toggle';
export const TASK_ADD = 'task:add';

const itemTemplate = document.querySelector('#task-item-template');
const listTemplate = document.querySelector('#task-list-template');

export class TaskItem extends HTMLElement {
  #task;
  #states = this.attachInternals().states;
  #content = itemTemplate.content.cloneNode(true);
  #title = this.#content.querySelector('h2');
  #status = this.#content.querySelector('[data-status]');
  #toggle = this.#content.querySelector('[data-toggle]');
  #details = this.#content.querySelector('[data-details]');
  #note = this.#content.querySelector('[data-note]');

  constructor() {
    super();
    this.#renderInstructions(false);
    this.#details.addEventListener('click', () => {
      const open = !this.#states.has('instructions-open');
      if (open) this.#states.add('instructions-open');
      else this.#states.delete('instructions-open');
      this.#renderInstructions(open);
    });
    this.#toggle.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent(TASK_TOGGLE, {
        bubbles: true,
        detail: { id: this.#task.id },
      }));
    });
  }

  connectedCallback() {
    this.append(this.#content);
  }

  get done() {
    return this.#states.has('done');
  }

  present(task) {
    this.#task = task;
    if (task.done) this.#states.add('done');
    else this.#states.delete('done');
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
  #content = listTemplate.content.cloneNode(true);
  #form = this.#content.querySelector('form');
  #formStatus = this.#content.querySelector('[role="status"]');
  #states = this.attachInternals().states;
  #filterButton = this.#content.querySelector('button[aria-pressed]');
  #rows = new Map();

  constructor() {
    super();
    this.#form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(this.#form);
      this.dispatchEvent(new CustomEvent(TASK_ADD, {
        bubbles: true,
        detail: { title: data.get('title'), note: data.get('note') },
      }));
    });
    this.#filterButton.addEventListener('click', () => {
      const pendingOnly = !this.#states.has('pending-only');
      if (pendingOnly) this.#states.add('pending-only');
      else this.#states.delete('pending-only');
      this.#filterButton.setAttribute('aria-pressed', String(pendingOnly));
      this.#applyFilter();
    });
  }

  connectedCallback() {
    this.prepend(this.#content);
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
        entry = { element: document.createElement('task-item') };
        this.#rows.set(task.id, entry);
        this.append(entry.element);
      }
      entry.element.present(task);
    }
    this.#applyFilter();
  }

  ownsItem(id, element) {
    return this.#rows.get(id)?.element === element;
  }

  #applyFilter() {
    for (const { element } of this.#rows.values()) {
      const hide = this.#states.has('pending-only') && element.done;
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
import { createTaskCollection } from './state.js';
import { TASK_ADD, TASK_TOGGLE, TaskItem, TaskList } from './components.js';

export function* program(mount) {
  if (!customElements.get('task-item')) customElements.define('task-item', TaskItem);
  if (!customElements.get('task-list')) customElements.define('task-list', TaskList);

  const view = document.createElement('task-list');
  const collection = createTaskCollection([
    { id: 'texto', title: 'Revisar texto', note: 'Confira o título e os links.', done: false },
    { id: 'pagina', title: 'Preparar página', note: 'Abra a página no celular.', done: false },
  ]);
  let tasks = collection.next().value;
  let nextId = 1;

  function addTask(draft) {
    const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
    const note = draft?.note ?? '';
    if (!title || title.length > 120 || typeof note !== 'string' || note.length > 300) return false;

    const task = { id: `tarefa-${nextId++}`, title, note: note.trim(), done: false };
    tasks = collection.next(current => [...current, task]).value;
    view.present(tasks);
    return true;
  }

  function toggleTask(id) {
    if (!tasks.some(task => task.id === id)) return;
    tasks = collection.next(current => current.map(task => task.id === id ? { ...task, done: !task.done } : task)).value;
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
