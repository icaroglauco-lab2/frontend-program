export const BOOK_ADD = 'book:add';
export const BOOK_TOGGLE = 'book:toggle';
export const shelfTag = 'reading-shelf';
export const bookTag = 'shelf-book';
const bookTemplate = document.querySelector('#shelf-book-template');

export class ShelfBook extends HTMLElement {
  #states = this.attachInternals().states;

  set read(value) {
    if (value) this.#states.add('read');
    else this.#states.delete('read');
  }

  get read() {
    return this.#states.has('read');
  }
}

export class ReadingShelf extends HTMLElement {
  #form;
  #list;
  #rows = new Map();
  #count;
  #status;
  #empty;
  #states = this.attachInternals().states;
  #initialized = false;

  constructor() {
    super();
    this.#states.add('all');
  }

  connectedCallback() {
    if (this.#initialized) return;
    this.#initialized = true;
    this.classList.add('reading-shelf');
    this.append(document.querySelector('#reading-shelf-template').content.cloneNode(true));
    this.#form = this.querySelector('form');
    this.#count = this.querySelector('.book-count');
    this.#status = this.querySelector('.shelf-status');
    this.#form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(this.#form);
      this.dispatchEvent(new CustomEvent(BOOK_ADD, {
        bubbles: true,
        detail: { title: data.get('title'), author: data.get('author') },
      }));
    });
    this.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
      this.#states.clear();
      this.#states.add(button.dataset.filter);
      this.querySelectorAll('[data-filter]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      this.#applyFilter();
    }));
    this.#list = this.querySelector('.book-list');
    this.#empty = this.querySelector('.empty-state');
  }

  reportAdd(added) {
    if (added) this.#form.reset();
    this.#status.textContent = added ? 'Livro adicionado à estante.' : 'Preencha título e autoria para continuar.';
  }

  present(books) {
    const activeIds = new Set(books.map(book => book.id));
    for (const [id, row] of this.#rows) {
      if (activeIds.has(id)) continue;
      row.entry.remove();
      this.#rows.delete(id);
    }

    let cursor = this.#list.firstElementChild;
    for (const book of books) {
      let row = this.#rows.get(book.id);
      if (!row) {
        row = this.#createRow(book.id);
        this.#rows.set(book.id, row);
      }

      if (row.book !== book) {
        row.entry.read = book.read;
        row.cover.className = `book-cover cover-${book.cover}`;
        row.title.textContent = book.title;
        row.author.textContent = book.author;
        row.action.textContent = book.read ? 'Marcar como não lido' : 'Marcar como lido';
        row.action.setAttribute('aria-pressed', String(book.read));
        row.badge.textContent = book.read ? 'LIDO' : 'QUERO LER';
        row.book = book;
      }

      if (row.entry !== cursor) this.#list.insertBefore(row.entry, cursor);
      cursor = row.entry.nextElementSibling;
    }
    this.#count.textContent = `${books.length} ${books.length === 1 ? 'livro' : 'livros'}`;
    this.#applyFilter();
  }

  #createRow(id) {
    const entry = document.createElement(bookTag);
    entry.className = 'book-entry';
    entry.setAttribute('role', 'article');
    const content = bookTemplate.content.cloneNode(true);
    const row = {
      entry,
      cover: content.querySelector('.book-cover'),
      title: content.querySelector('h3'),
      author: content.querySelector('.book-info p'),
      action: content.querySelector('.book-action'),
      badge: content.querySelector('.book-badge'),
    };
    row.action.addEventListener('click', () => this.dispatchEvent(new CustomEvent(BOOK_TOGGLE, {
      bubbles: true,
      detail: { id },
    })));
    entry.append(content);
    return row;
  }

  #applyFilter() {
    let visible = 0;
    for (const entry of this.#list.children) {
      const matches = this.#states.has('all')
        || (this.#states.has('read') && entry.read)
        || (this.#states.has('unread') && !entry.read);
      if (!matches && entry.contains(document.activeElement)) {
        this.querySelector('[data-filter][aria-pressed="true"]').focus();
      }
      entry.hidden = !matches;
      if (matches) visible++;
    }
    this.#empty.hidden = visible > 0;
    this.#empty.textContent = this.#list.children.length === 0
      ? 'Sua estante começa com uma boa história.'
      : 'Nenhum livro nesta seção ainda.';
  }
}
