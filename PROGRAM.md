# Contrato do exemplo

O exemplo principal usa JavaScript em `src/js/`. O TypeScript Lite usa os módulos `.ts` em `src/` e explicita os tipos do evento, da API e do iterador. As duas versões seguem o mesmo contrato.

## Estado e responsabilidades

| Estado | Dono | Duração |
| --- | --- | --- |
| Regra expandida ou recolhida | `CounterElement`, via iterador próprio | Até desmontar a instância |
| Total de unidades e limites | Módulo `program` | Até destruir o programa ou recarregar |
| Total exibido e mensagem | Projeção entregue pelo programa ao componente | Até a última operação |
| Elemento de montagem | Módulo `main` | Vida do documento |

O gerador de estado é iniciado no construtor com `.next()`. A transição `.next(current => ({ ...current, expanded: !current.expanded }))` devolve o estado novo. Criar um objeto novo mantém o estado anterior disponível para comparação. O exemplo de terminal mostra as duas transições e verifica o objeto inicial.

## Evento e política

- `counter:adjust` é um `CustomEvent<AdjustIntent>` que propaga no DOM. O componente emite o evento com `delta: 1` ou `delta: -1` quando uma pessoa aciona os botões.
- O programa aceita eventos da instância ativa e valida o valor de `delta`. Aceita totais de 0 a 5. Ao atingir um limite, mantém o total e projeta a mensagem correspondente no elemento.
- O botão de regra é uma interação local. Ele altera `aria-expanded` e a visibilidade do texto diretamente por meio do iterador da instância.
- O exemplo usa memória local ao programa. Recarregar reinicia em zero. O total é independente do estado de expansão.

## Ciclo de vida e API

A chamada a `program(mount)` cria um iterador. O primeiro `.next()` monta o elemento e entrega um objeto de API congelado. `adjust(delta)` aplica a regra, `snapshot()` devolve uma leitura do total e `destroy()` remove o listener e desmonta o elemento. Uma montagem ativa impede iniciar outro programa no mesmo nó. `destroy()` pode ser chamado mais de uma vez.

## Verificação

- O exemplo de terminal percorreu o estado inicial, a abertura e o fechamento e confirmou que o objeto inicial permaneceu intacto.
- Na compilação de produção, o Chromium passou pelos limites de 0 e 5, pelos botões de adição e remoção, pela expansão da regra e pelo reset ao recarregar. O teste foi executado no desktop com teclado e em celular emulado a 320 px com toque.
