import { stateIterator } from './state.js';

export const TASK_TOGGLE = 'task:toggle';

class TaskItem extends HTMLElement {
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
    this.#note.textContent = task.note;
  }

  #renderInstructions(open) {
    this.#details.textContent = open ? 'Ocultar instruções' : 'Ver instruções';
    this.#details.setAttribute('aria-expanded', String(open));
    this.#note.hidden = !open;
  }
}

class TaskList extends HTMLElement {
  #filter = stateIterator(false);
  #pendingOnly = this.#filter.next().value;
  #filterButton = document.createElement('button');
  #rows = new Map();

  constructor() {
    super();
    this.#filterButton.textContent = 'Só pendentes';
    this.#filterButton.setAttribute('aria-pressed', 'false');
    this.#filterButton.addEventListener('click', () => {
      this.#pendingOnly = this.#filter.next(onlyPending => !onlyPending).value;
      this.#filterButton.setAttribute('aria-pressed', String(this.#pendingOnly));
      this.#applyFilter();
    });
  }

  connectedCallback() {
    this.prepend(this.#filterButton);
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

export function registerTaskElements() {
  if (!customElements.get('task-item')) customElements.define('task-item', TaskItem);
  if (!customElements.get('task-list')) customElements.define('task-list', TaskList);
}
