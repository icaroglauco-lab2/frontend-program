# Por que separar o programa da interface?

Uma aplicação muda por razões diferentes. O texto de um botão pode mudar porque ficou difícil de entender. O limite de um contador pode mudar porque a regra do produto mudou. Se essas decisões vivem no mesmo manipulador de clique, alterar a tela exige reler a regra, e reutilizar a regra exige atravessar código de interface. O Frontend Program organiza o código pela responsabilidade de cada decisão.

## O navegador já oferece uma linguagem para a interface

Web Components dão nome às partes da página e permitem expressá-las como elementos HTML. Cada elemento reúne seu DOM, suas interações e os dados de que precisa para se apresentar. Essa escolha torna o fluxo legível com ferramentas do próprio navegador. Dá para inspecionar o elemento, observar o evento e localizar a função que o recebe. O custo é escrever explicitamente a ligação entre eventos, operações e renderização. Esse trabalho aparece no código e pode valer a pena quando as fronteiras importam para quem vai manter a aplicação.

## A autoridade acompanha o alcance da decisão

No contador, o programa decide se o total pode passar de cinco. O componente que agrupa o contador decide se mostra o painel da regra. Dentro do painel, cada instância decide se seus próprios detalhes ficam abertos. Quando o grupo oculta o painel, a instância continua montada e conserva sua escolha. Essa diferença ajuda a encontrar o lugar de uma nova decisão. Pergunte quem precisa conhecer o valor e por quanto tempo ele deve existir. Um valor usado pelas operações da aplicação pertence ao programa. Uma escolha compartilhada por controles da mesma região pertence ao componente que coordena essa região. Uma escolha de uma só instância pertence ao próprio elemento.

## O caminho da ação fica visível

Na lista de tarefas, enviar o formulário emite `task:add` com o título e a nota. O programa verifica a origem, valida os campos, acrescenta a tarefa e entrega a coleção atualizada a `present()`. O componente decide como traduzir essa coleção em elementos e só limpa o formulário após a confirmação. A operação também fica disponível na API do programa. Assim, um novo ponto de entrada pode acionar a mesma regra sem duplicar a validação. Em contraste, clicar em “Só pendentes” muda apenas o recorte da lista na tela. O componente pode aplicar o filtro diretamente porque a coleção de tarefas continua a mesma.

## O gerador torna a pausa parte do contrato

```js
const runningProgram = program(mount);
const first = runningProgram.next();
if (first.done) throw new Error('O programa não entregou a API.');
const app = first.value;
```

Chamar `program(mount)` cria um iterador. O primeiro `.next()` executa a montagem até o `yield` que entrega a API. Esse ponto separa a preparação da aplicação do momento em que o ponto de entrada pode chamar suas operações. O gerador de `createComponentState()` usa a mesma pausa de outra forma. O primeiro `.next()` lê o valor inicial. Depois, cada `.next(reducer)` recebe uma função que calcula o próximo valor. Esse protocolo compensa quando nomear as transições ajuda a entender a interação. Uma propriedade simples costuma bastar quando o valor tem uma única atualização evidente.

## Como aplicar em outro projeto

Comece com uma ação real, como concluir uma tarefa. Escreva a operação no programa e decida quais regras ela deve aplicar. Dê nome à intenção que sai da interface, declare os dados que o evento carrega e defina o que `present()` precisa receber para atualizar a tela. Ligue esse caminho em `main.js` e percorra-o no navegador. Quando houver uma segunda ação, use o primeiro caminho como referência para decidir o que se repete e o que pertence apenas ao novo componente.

A estrutura ganha valor quando surgem regras que precisam valer para vários controles ou quando partes da interface passam a evoluir juntas. Um widget que só abre e fecha um painel pode começar com um elemento e um campo local. Para uma aplicação que guarda dados, acrescente o mecanismo de persistência no programa e documente o que acontece quando a gravação falha. Os exemplos deste repositório usam memória, então recarregar a página reinicia os dados.

Continue pelo [tutorial da lista de tarefas](README.md#tutorial--crie-uma-aplicação-do-zero), pelo [contrato do contador](PROGRAM.md) ou pelas [aplicações completas](examples/README.md).
