# Aplicações de exemplo

Cada pasta implementa uma aplicação pequena, mas completa. Os exemplos usam HTML nativo, Web Components e JavaScript sem biblioteca de interface.

## Estante de leitura

[Abrir no GitHub Pages](https://icaroglauco-lab2.github.io/frontend-program/examples/leituras/) · [Abrir o código](leituras/)

Uma lista pessoal de livros. O formulário em `components.js` emite `book:add`; o programa valida os campos, atualiza a coleção e chama `present()`. Filtros e marcação de leitura exercitam mudanças diferentes sobre a mesma coleção. O estado só existe enquanto a página está aberta.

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
