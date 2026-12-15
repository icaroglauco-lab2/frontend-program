import { TASK_TOGGLE, TaskItem, TaskList } from './components.js';

export function* program(mount) {
  if (!customElements.get('task-item')) customElements.define('task-item', TaskItem);
  if (!customElements.get('task-list')) customElements.define('task-list', TaskList);

  const view = document.createElement('task-list');
  let tasks = [
    { id: 'texto', title: 'Revisar texto', note: 'Confira o título e os links.', done: false },
    { id: 'pagina', title: 'Preparar página', note: 'Abra a página no celular.', done: false },
  ];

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

  function destroy() {
    view.removeEventListener(TASK_TOGGLE, onToggle);
    view.remove();
  }

  view.addEventListener(TASK_TOGGLE, onToggle);
  mount.append(view);
  view.present(tasks);
  yield Object.freeze({ toggleTask, destroy });
}
