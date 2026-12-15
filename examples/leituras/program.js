import { BOOK_ADD, BOOK_TOGGLE, ReadingShelf, shelfTag } from './components.js';

export function* program(mount) {
  if (!customElements.get(shelfTag)) customElements.define(shelfTag, ReadingShelf);
  const view = document.createElement(shelfTag);
  let nextId = 4;
  let books = [
    { id: 'a1', title: 'A vida não é útil', author: 'Ailton Krenak', read: false, cover: 'green' },
    { id: 'a2', title: 'Ideias para adiar o fim do mundo', author: 'Ailton Krenak', read: true, cover: 'orange' },
    { id: 'a3', title: 'Pequeno manual antirracista', author: 'Djamila Ribeiro', read: false, cover: 'blue' },
  ];

  function addBook(draft) {
    const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
    const author = typeof draft?.author === 'string' ? draft.author.trim() : '';
    if (!title || !author || title.length > 100 || author.length > 80) return false;
    books = [...books, { id: `book-${nextId++}`, title, author, read: false, cover: ['green', 'orange', 'blue'][nextId % 3] }];
    view.present(books);
    return true;
  }

  function onAdd(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    view.reportAdd(addBook(event.detail));
  }

  function onToggle(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    const id = event.detail?.id;
    if (!books.some(book => book.id === id)) return;
    books = books.map(book => book.id === id ? { ...book, read: !book.read } : book);
    view.present(books);
  }

  function destroy() {
    view.removeEventListener(BOOK_ADD, onAdd);
    view.removeEventListener(BOOK_TOGGLE, onToggle);
    view.remove();
  }

  view.addEventListener(BOOK_ADD, onAdd);
  view.addEventListener(BOOK_TOGGLE, onToggle);
  mount.append(view);
  view.present(books);
  yield Object.freeze({ addBook, destroy });
}
