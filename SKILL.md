---
name: frontend-program
description: "Implemente frontends JavaScript ou TypeScript com Web Components, estado local em geradores e uma API de aplicação montada por um ponto de entrada fino."
---

# Frontend Program

Leia o contrato de arquitetura do projeto, o ponto de entrada e os módulos existentes. Use [PROGRAM.md](PROGRAM.md) como exemplo de contrato para uma nova aplicação.

- No módulo `program`, concentre estado global da aplicação, composição, políticas, validação, armazenamento e ciclo de vida. Importe as classes de componentes e registre os elementos diretamente na inicialização, antes de montá-los. Valide a origem e o conteúdo dos eventos conforme o domínio. Exponha operações nomeadas e projeções para as views.
- No módulo `components`, mantenha o estado visual de alto nível no grupo que ele coordena. Use esse escopo para sincronizar interações entre elementos ou componentes daquela área.
- Declare a estrutura dos elementos em `<template>` no HTML. Clone `template.content` para cada instância, consulte os nós na cópia e conecte os eventos no componente. Use `present()` para preencher os nós com os dados do programa.
- Cada `HTMLElement` administra o estado específico de sua instância. Use iteradores separados para o grupo e para as instâncias com estado próprio. Inicialize com `.next()` e aplique reducers imutáveis por `.next(reducer)`.
- No módulo `main`, carregue estilos e monte o programa uma vez. Se o contrato usa um gerador de ciclo de vida, inicialize a API no primeiro `yield` e consuma esse valor apenas uma vez.
- Use a fonte de dados escolhida no contrato para confirmar o resultado de uma gravação. Mantenha credenciais fora de armazenamento do navegador e de logs. Quando uma operação falhar, comunique o erro na view que a iniciou.
- Registre em `PROGRAM.md` a propriedade e duração de cada estado, eventos e payloads, fonte canônica dos dados, ciclo de vida e limites.
- Verifique uma transição válida e um limite ou erro pelo fluxo real. Diferencie essa evidência do resultado de compilação.

O [tutorial da lista de tarefas](tarefas/) constrói uma aplicação completa, do HTML aos eventos, operações e renderização. Os exemplos de [estante de leitura](examples/leituras/) e [temporizador de foco](examples/foco/) mostram aplicações completas com estilos e interações distintas. O [exemplo em JavaScript](src/js/main.js) mostra o percurso entre componente, evento e API. A [versão TypeScript Lite](src/main.ts) explicita os tipos do mesmo contrato.
