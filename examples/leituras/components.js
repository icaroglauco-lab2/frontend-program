export const BOOK_ADD = 'book:add';
export const BOOK_TOGGLE = 'book:toggle';
export const shelfTag = 'reading-shelf';
export const bookTag = 'shelf-book';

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
  #form = document.createElement('form');
  #list = document.createElement('div');
  #count = document.createElement('p');
  #status = document.createElement('p');
  #empty = document.createElement('p');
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
    this.innerHTML = `
      <header class="masthead">
        <a class="wordmark" href="../../">FP<span> /</span> EXEMPLOS</a>
        <span class="issue">LEITURAS · 001</span>
      </header>
      <section class="intro" aria-labelledby="page-title">
        <div><p class="eyebrow">SUA PRÓXIMA PÁGINA</p><h1 id="page-title">Uma estante<br>em movimento.</h1></div>
        <p class="intro-note">Guarde os livros que chamaram sua atenção. Quando terminar, marque a leitura e abra espaço para o próximo.</p>
      </section>
      <section class="shelf-layout" aria-label="Estante de leitura">
        <aside class="add-panel"><p class="eyebrow">ADICIONAR À ESTANTE</p><h2>Um título novo</h2><div class="form-slot"></div><p class="form-note">Seus livros ficam nesta página enquanto ela estiver aberta.</p></aside>
        <div class="collection"><div class="collection-head"><div><p class="eyebrow">CATÁLOGO PESSOAL</p><h2>Na sua lista</h2></div><p class="book-count"></p></div><nav class="filters" aria-label="Filtrar livros"><button type="button" data-filter="all" aria-pressed="true">Todos</button><button type="button" data-filter="unread" aria-pressed="false">Quero ler</button><button type="button" data-filter="read" aria-pressed="false">Lidos</button></nav><div class="book-list"></div><p class="empty-state" hidden></p><p class="shelf-status" role="status"></p></div>
      </section>
      <footer class="colophon"><span>UM EXEMPLO DE APLICAÇÃO</span><a href="https://github.com/icaroglauco-lab2/frontend-program/tree/main/examples/leituras">VER CÓDIGO ↗</a></footer>
    `;
    this.#form.innerHTML = `
      <label>Título<input name="title" autocomplete="off" maxlength="100" required placeholder="O nome do livro"></label>
      <label>Autoria<input name="author" autocomplete="off" maxlength="80" required placeholder="Quem escreveu"></label>
      <button class="add-button" type="submit">Adicionar livro <span aria-hidden="true">↗</span></button>
    `;
    this.#list.className = 'book-list';
    this.#count = this.querySelector('.book-count');
    this.#status = this.querySelector('.shelf-status');
    this.querySelector('.form-slot').append(this.#form);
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
    this.#list.replaceChildren();
    for (const book of books) {
      const entry = document.createElement(bookTag);
      entry.className = 'book-entry';
      entry.setAttribute('role', 'article');
      entry.read = book.read;
      const cover = document.createElement('div');
      cover.className = `book-cover cover-${book.cover}`;
      cover.setAttribute('aria-hidden', 'true');
      cover.innerHTML = '<span></span><span></span><span></span>';
      const info = document.createElement('div');
      info.className = 'book-info';
      const title = document.createElement('h3');
      title.textContent = book.title;
      const author = document.createElement('p');
      author.textContent = book.author;
      const action = document.createElement('button');
      action.className = 'book-action';
      action.type = 'button';
      action.textContent = book.read ? 'Marcar como não lido' : 'Marcar como lido';
      action.setAttribute('aria-pressed', String(book.read));
      action.addEventListener('click', () => this.dispatchEvent(new CustomEvent(BOOK_TOGGLE, {
        bubbles: true,
        detail: { id: book.id },
      })));
      info.append(title, author, action);
      const badge = document.createElement('span');
      badge.className = 'book-badge';
      badge.textContent = book.read ? 'LIDO' : 'QUERO LER';
      entry.append(cover, info, badge);
      this.#list.append(entry);
    }
    this.#count.textContent = `${books.length} ${books.length === 1 ? 'livro' : 'livros'}`;
    this.#applyFilter();
  }

  #applyFilter() {
    let visible = 0;
    for (const entry of this.#list.children) {
      const matches = this.#states.has('all')
        || (this.#states.has('read') && entry.read)
        || (this.#states.has('unread') && !entry.read);
      entry.hidden = !matches;
      if (matches) visible++;
    }
    this.#empty.hidden = visible > 0;
    this.#empty.textContent = this.#list.children.length === 0
      ? 'Sua estante começa com uma boa história.'
      : 'Nenhum livro nesta seção ainda.';
  }
}
