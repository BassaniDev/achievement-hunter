# Achievement Hunter

Guia e rastreador de conquistas (100%) de jogos da Steam. Começa com as 54 conquistas de **Baldur's Gate 3**.

- Lista completa com nome oficial em PT-BR (e original em inglês), descrição e ícone da Steam
- Checkbox por conquista e barra de progresso geral (ex.: `15/54 concluídas — 27%`)
- Filtros por status (Todas / Faltantes / Concluídas), por Ato/Categoria e por alerta (Perdível, Modo Honra, Dark Urge…), além de busca instantânea sem acentos
- Passo a passo resumido em um painel expansível em cada card
- Opção para esconder spoilers das conquistas ocultas
- Backup do progresso: exportar e importar em JSON

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # testes
npm run build    # build de produção em dist/
```

O progresso fica salvo no navegador (localStorage). A camada de persistência já está pronta para trocar por um banco de dados, e a sincronização com a Steam tem o contrato definido em `src/services/steam/`.

## Adicionando um jogo

```bash
npm run steam:fetch -- <appId> <id-do-jogo>   # ex.: npm run steam:fetch -- 1145360 hades
```

1. O comando cria `src/data/games/<id>/achievements.json` com os dados oficiais da Steam.
2. Crie `src/data/games/<id>/game.ts` (copie o do BG3) com as categorias, as tags e a cor do tema.
3. Preencha `category`, `tags`, `difficulty`, `missable` e `steps` de cada conquista.
4. Registre o jogo em `src/data/games/index.ts`.

Rode `npm test`: o teste de dados aponta as conquistas sem guia e as categorias ou tags que não foram declaradas.
