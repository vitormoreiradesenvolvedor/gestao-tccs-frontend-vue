# 2. Estrutura de pastas

## O mapa rápido

> As **páginas** ficam em `src/views/`.
> Os **pedaços reaproveitados** ficam em `src/components/`.
> A **conversa com a API** fica em `src/api/`.
> As **rotas** ficam em `src/router/`.
> O **CSS** fica em `src/assets/`.
> Os **testes** ficam em `e2e/`.
> A **documentação** fica em `docs/`.

## A árvore completa

```
.
├── run.sh                      Sobe backend e front juntos, Ctrl+C derruba os dois
├── index.html                  Página HTML única, carrega o src/main.js
├── package.json                Dependências e scripts (dev, build, test:e2e)
├── vite.config.js              Porta do servidor e proxy de /api e /media para o Django
├── playwright.config.js        Configuração dos testes E2E
│
├── src/
│   ├── main.js                 Ponto de entrada: cria o app Vue, liga o router e o CSS
│   ├── App.vue                 Moldura fixa: menu lateral + área onde a tela aparece
│   │
│   ├── api/
│   │   ├── client.js           ÚNICO arquivo que faz fetch para o backend
│   │   └── dominio.js          Listas fixas (status, tipos, idiomas, semestres)
│   │
│   ├── router/
│   │   └── index.js            Lista de rotas: qual URL abre qual tela
│   │
│   ├── views/                  UMA TELA POR ARQUIVO
│   │   ├── DashboardView.vue           Indicadores e gráficos
│   │   ├── TccsView.vue                Listagem de TCCs, busca, status, PDF
│   │   ├── TccFormView.vue             Formulário de cadastro e de edição
│   │   ├── AlunosView.vue              Lista de alunos
│   │   ├── ProfessoresView.vue         Lista de professores
│   │   ├── CursosView.vue              Lista de cursos
│   │   ├── DepartamentosView.vue       Lista de departamentos
│   │   └── UnidadesAcademicasView.vue  Lista de unidades acadêmicas
│   │
│   ├── components/             PEDAÇOS USADOS POR VÁRIAS TELAS
│   │   ├── ListaEntidade.vue   Tabela com busca, usada pelas 5 telas simples
│   │   ├── EtiquetaStatus.vue  A bolinha colorida com o nome do status
│   │   └── GraficoChartJs.vue  Envelope em volta do Chart.js
│   │
│   └── assets/
│       └── estilos.css         Todo o CSS: cores, tabela, botão, campo, cartão
│
├── e2e/                        TESTES DE PONTA A PONTA
│   ├── apoio.js                        Funções de apoio e o PDF de teste
│   ├── listagem-e-busca.spec.js        Testa listar, buscar e navegar
│   ├── cadastro-upload-status.spec.js  Testa cadastrar, subir PDF, trocar status
│   └── dashboard.spec.js               Testa indicadores e gráficos
│
├── docs/                       ESTA DOCUMENTAÇÃO
│   ├── imagens/                Prints das telas
│   └── *.md
│
├── backend/                    Backend do professor, baixado pelo run.sh (fora do git)
└── .run-logs/                  Logs da última execução do run.sh (fora do git)
```

## Como saber onde mexer

| Quero mudar... | Abro este arquivo |
| --- | --- |
| O que aparece em uma tela | O arquivo correspondente em `src/views/` |
| O menu lateral | `src/App.vue` |
| Uma URL nova no sistema | `src/router/index.js` |
| Um endpoint ou o jeito de chamar a API | `src/api/client.js` |
| Cores, espaçamentos, botões, tabela | `src/assets/estilos.css` |
| O formato da tabela das telas simples | `src/components/ListaEntidade.vue` |
| Um gráfico novo no dashboard | `src/views/DashboardView.vue` |
| O endereço do backend | `vite.config.js`, na parte do `proxy` |
| O jeito de subir o projeto | `run.sh` |
