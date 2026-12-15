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
