# Contrato do exemplo

O exemplo principal usa JavaScript em `src/js/`. O TypeScript Lite usa os módulos `.ts` em `src/` e explicita os tipos do evento, da API e do iterador. As duas versões seguem o mesmo contrato.

## Estado e responsabilidades

| Estado | Dono | Duração |
| --- | --- | --- |
| Total de unidades e limites | Escopo global da aplicação, no módulo `program` | Até destruir o programa ou recarregar |
| Visibilidade do painel de regras | Escopo de alto nível do grupo em `CounterElement` | Até desmontar o grupo |
| Expansão dos detalhes do limite | Escopo específico da instância de `CounterRuleElement` | Até desmontar o painel, inclusive ao ocultar e reabrir a regra |
| Total exibido e mensagem | Projeção entregue pelo programa ao componente | Até a última operação |
| Elemento de montagem | Módulo `main` | Vida do documento |

O grupo e o painel usam instâncias independentes de `createComponentState()`, inicializadas no construtor com `.next()`. Cada chamada a `.next(reducer)` devolve um novo estado para seu dono renderizar. A função geradora descreve as pausas e transições; cada chamada cria um iterador que avança com `.next()`. O tutorial do README acompanha o protocolo com duas transições.

## Evento e política

- `counter:adjust` é um `CustomEvent<AdjustIntent>` que propaga no DOM. O componente emite o evento com `delta: 1` ou `delta: -1` quando uma pessoa aciona os botões.
- O programa aceita eventos da instância ativa e valida o valor de `delta`. Aceita totais de 0 a 5. Ao atingir um limite, mantém o total e projeta a mensagem correspondente no elemento.
- O botão “Mostrar regra” altera `ruleVisible` no grupo, que atualiza `aria-expanded` no botão e a visibilidade do painel.
- O botão “Ver detalhes do limite” altera `detailsExpanded` no painel. Ocultar e reabrir a regra mantém a expansão dessa instância.
- O exemplo mantém o total em memória no programa. Ao recarregar, o total volta a zero e as duas regiões voltam a ficar recolhidas.

## Ciclo de vida e API

A chamada a `program(mount)` cria um iterador a partir do gerador do ciclo de vida. No primeiro `.next()`, o programa registra os elementos diretamente com `customElements.define()`, monta o contador e entrega um objeto de API congelado. `adjust(delta)` aplica a regra, `snapshot()` devolve uma leitura do total e `destroy()` remove o listener e desmonta o elemento. Uma montagem ativa impede iniciar outro programa no mesmo nó. `destroy()` pode ser chamado mais de uma vez.

## Verificação

- O tutorial mostra o estado inicial, a abertura e o fechamento e explica por que o objeto inicial permanece intacto.
- Nas duas versões, o Chromium passou pelos limites de 0 e 5, pelos botões de adição e remoção e pelo reset ao recarregar. Ocultar e reabrir a regra preservou os detalhes expandidos. Fechar os detalhes manteve o painel aberto. Os testes abrangeram desktop com teclado e celular emulado a 320 px com toque.
