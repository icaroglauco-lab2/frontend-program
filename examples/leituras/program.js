import { BOOK_ADD, BOOK_TOGGLE, ReadingShelf, ShelfBook, bookTag, shelfTag } from './components.js';

export function* program(mount) {
  if (!customElements.get(bookTag)) customElements.define(bookTag, ShelfBook);
  if (!customElements.get(shelfTag)) customElements.define(shelfTag, ReadingShelf);
  const view = document.createElement(shelfTag);
  const shelfState = (function* () {
    let shelf = { nextId: 4, books: [
    { id: 'a1', title: 'A vida não é útil', author: 'Ailton Krenak', read: false, cover: 'green' },
    { id: 'a2', title: 'Ideias para adiar o fim do mundo', author: 'Ailton Krenak', read: true, cover: 'orange' },
    { id: 'a3', title: 'Pequeno manual antirracista', author: 'Djamila Ribeiro', read: false, cover: 'blue' },
    ] };
    while (true) {
      const update = yield shelf;
      shelf = update(shelf);
    }
  })();
  const initialShelf = shelfState.next().value;
  let currentShelf = initialShelf;

  function updateShelf(reduce) {
    const nextShelf = shelfState.next(reduce).value;
    if (nextShelf === currentShelf) return;
    currentShelf = nextShelf;
    view.present(nextShelf.books);
  }

  function addBook(draft) {
    const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
    const author = typeof draft?.author === 'string' ? draft.author.trim() : '';
    if (!title || !author || title.length > 100 || author.length > 80) return false;
    updateShelf(({ books, nextId }) => {
      const cover = ['green', 'orange', 'blue'][(nextId + 1) % 3];
      const book = { id: `book-${nextId}`, title, author, read: false, cover };
      return { books: [...books, book], nextId: nextId + 1 };
    });
    return true;
  }

  function onAdd(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    view.reportAdd(addBook(event.detail));
  }

  function onToggle(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    const id = event.detail?.id;
    if (typeof id !== 'string') return;
    updateShelf(current => {
      if (!current.books.some(book => book.id === id)) return current;
      return {
        ...current,
        books: current.books.map(book => book.id === id ? { ...book, read: !book.read } : book),
      };
    });
  }

  function destroy() {
    view.removeEventListener(BOOK_ADD, onAdd);
    view.removeEventListener(BOOK_TOGGLE, onToggle);
    view.remove();
  }

  view.addEventListener(BOOK_ADD, onAdd);
  view.addEventListener(BOOK_TOGGLE, onToggle);
  mount.append(view);
  view.present(initialShelf.books);
  yield Object.freeze({ addBook, destroy });
}
