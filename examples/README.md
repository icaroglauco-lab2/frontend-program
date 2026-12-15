# Aplicações de exemplo

Cada pasta implementa uma aplicação pequena, mas completa. Os exemplos usam HTML nativo, Web Components e JavaScript sem biblioteca de interface.

## Estante de leitura

[Abrir no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/examples/leituras/) · [Abrir o código](leituras/)

Uma lista pessoal de livros. O formulário em `components.js` emite `book:add`; o programa valida os campos, atualiza a coleção e chama `present()`. Filtros e marcação de leitura exercitam mudanças diferentes sobre a mesma coleção. O estado só existe enquanto a página está aberta.

Em `program.js`, a declaração de `shelfState` chama o gerador ali mesmo. O primeiro `.next()` entrega a coleção e o próximo ID. As chamadas seguintes recebem uma função que calcula a nova coleção e o próximo ID juntos. Em `components.js`, cada elemento `ReadingShelf` guarda o filtro em `this.attachInternals().states`. Ao selecionar um filtro, o elemento atualiza seu estado nativo e o atributo `aria-pressed` dos botões. Quando chega uma coleção atualizada, a estante consulta o mesmo estado para decidir quais livros mostrar.

Cada linha é um elemento `<shelf-book>`. Ao clicar em “Marcar como lido”, a estante emite `book:toggle` com o ID do livro. O programa usa `shelfState.next(update)` para atualizar o registro na coleção e devolve os livros a `present()`. A atribuição abaixo traduz o valor da coleção em estado nativo do elemento.

```js
entry.read = book.read;
```

O setter de `read` adiciona ou remove `read` em `ElementInternals.states`. O CSS usa `shelf-book:state(read)` para riscar o título, e o filtro consulta `entry.read`. Assim, os elementos usam estados nativos para apresentação e o iterador fica no programa, fora dos elementos HTML, como fonte do estado da coleção.

## Temporizador de foco

[Abrir no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/examples/foco/) · [Abrir o código](foco/)

Um relógio com três durações, iniciar, pausar e reiniciar. `components.js` envia intenções pelos eventos. `program.js` controla o intervalo, calcula o tempo restante e envia uma projeção para `present()`. `destroy()` cancela o intervalo ao encerrar a aplicação.

## Estrutura de cada aplicação

| Arquivo | Papel |
| --- | --- |
| `index.html` | Define a página e carrega o módulo de entrada. |
| `main.js` | Carrega o CSS, encontra `#app` e inicia `program()`. |
| `components.js` | Define o elemento visual, seus controles e os eventos emitidos. |
| `program.js` | Define os dados, valida as operações e atualiza a view. |
| `styles.css` | Define a identidade visual e os pontos de quebra. |

Para executar localmente, na raiz do repositório, rode `npm run dev` e abra a rota indicada no README principal. Os dados são exemplos em memória e voltam ao início ao recarregar a página.
