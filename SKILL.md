---
name: frontend-program
description: "Implemente frontends JavaScript ou TypeScript com Web Components, estado local em geradores e uma API de aplicação montada por um ponto de entrada fino."
---

# Frontend Program

Leia o contrato de arquitetura do projeto, o ponto de entrada e os módulos existentes. Use [PROGRAM.md](PROGRAM.md) como exemplo de contrato para uma nova aplicação.

- No módulo `components`, concentre renderização, estado transitório e eventos de intenção. Cada `HTMLElement` com estado cria o próprio iterador no construtor, consome o primeiro valor e aplica reducers imutáveis por `.next(reducer)`.
- No módulo `program`, concentre composição, políticas, validação, armazenamento e ciclo de vida. Valide a origem e o conteúdo dos eventos conforme o domínio. Exponha operações nomeadas e projeções para as views.
- No módulo `main`, carregue estilos e monte o programa uma vez. Se o contrato usa um gerador de ciclo de vida, inicialize a API no primeiro `yield` e consuma esse valor apenas uma vez.
- Use a fonte de dados escolhida no contrato para confirmar o resultado de uma gravação. Mantenha credenciais fora de armazenamento do navegador e de logs. Quando uma operação falhar, comunique o erro na view que a iniciou.
- Registre em `PROGRAM.md` a propriedade e duração de cada estado, eventos e payloads, fonte canônica dos dados, ciclo de vida e limites.
- Verifique uma transição válida e um limite ou erro pelo fluxo real. Diferencie essa evidência do resultado de compilação.

O [exemplo de terminal](examples/estado.js) mostra o protocolo de reducers. O [exemplo em JavaScript](src/js/main.js) mostra o percurso entre componente, evento e API. A [versão TypeScript Lite](src/main.ts) explicita os tipos do mesmo contrato.
