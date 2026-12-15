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
