export const TASK_TOGGLE = 'task:toggle';
export const TASK_ADD = 'task:add';

export class TaskItem extends HTMLElement {
  #task;
  #states = this.attachInternals().states;
  #title = document.createElement('h2');
  #status = document.createElement('p');
  #toggle = document.createElement('button');
  #details = document.createElement('button');
  #note = document.createElement('p');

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
    this.append(this.#title, this.#status, this.#toggle, ' ', this.#details, this.#note);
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
  #form = document.createElement('form');
  #formStatus = document.createElement('p');
  #states = this.attachInternals().states;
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
      const pendingOnly = !this.#states.has('pending-only');
      if (pendingOnly) this.#states.add('pending-only');
      else this.#states.delete('pending-only');
      this.#filterButton.setAttribute('aria-pressed', String(pendingOnly));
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
