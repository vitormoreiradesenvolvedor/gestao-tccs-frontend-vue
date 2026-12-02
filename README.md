# Gestão de TCCs (front-end em Vue.js)

Front-end do Sistema de Gestão de Trabalhos de Conclusão de Curso da disciplina GAC116 (Programação Web).
Consome a API REST em Django REST Framework do projeto [ufla-prog-web/projeto-gestao-tccs](https://github.com/ufla-prog-web/projeto-gestao-tccs).

Tecnologia escolhida: **Vue.js 3** com Vite, Vue Router e Chart.js.

![Dashboard](docs/imagens/dashboard.png)

## O que a aplicação faz

| Critério do trabalho | Onde está |
| --- | --- |
| Listagem e busca de entidades | Telas de TCCs, Alunos, Professores, Cursos, Departamentos e Unidades Acadêmicas |
| Cadastramento de TCCs | Tela `Cadastrar TCC`, com todos os campos e a banca |
| Interface para alterar o status | Select de status direto na linha da listagem de TCCs |
| Gestão de arquivos com upload de PDF | Campo de upload no formulário e link `Abrir PDF` na listagem |
| Dashboard de estatísticas | Tela inicial, com cinco indicadores e oito gráficos |

Extras: edição e exclusão de TCC, filtros por status e tipo, validação de PDF no navegador e suíte de testes E2E com Playwright.

## Como rodar com um comando

```bash
./run.sh
```

O script cuida de tudo: baixa o backend do professor, cria o ambiente virtual do Python, instala as dependências, popula o banco, sobe o Django e o Vite, e imprime no terminal um painel com os endereços, as credenciais do admin e como validar cada critério da nota. Um `Ctrl+C` derruba os dois serviços juntos.

```bash
./run.sh --reset    # apaga o banco e popula de novo antes de subir
./run.sh --e2e      # sobe tudo, roda os 15 testes E2E e encerra
./run.sh --ajuda    # mostra as opções
```

Detalhes em [docs/08-script-run.md](docs/08-script-run.md).

## Como rodar na mão

### 1. Backend (precisa estar no ar primeiro)

```bash
git clone https://github.com/ufla-prog-web/projeto-gestao-tccs
cd projeto-gestao-tccs
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python load.py                  # popula o banco com dados de exemplo
python manage.py runserver      # http://127.0.0.1:8000
```

### 2. Front-end

```bash
npm install
npm run dev                     # http://127.0.0.1:5173
```

O Vite faz proxy de `/api` e `/media` para `http://127.0.0.1:8000`, então não existe problema de CORS e nenhuma URL fica fixa no código.

### 3. Testes E2E

Com o backend e o front no ar:

```bash
npx playwright install chromium   # só na primeira vez
npm run test:e2e
```

## Documentação

A pasta [`docs/`](docs/) explica o projeto passo a passo:

* [Visão geral](docs/01-visao-geral.md)
* [Estrutura de pastas](docs/02-estrutura-de-pastas.md)
* [Fluxo da aplicação](docs/03-fluxo-da-aplicacao.md)
* [Telas](docs/04-telas.md)
* [Integração com a API](docs/05-integracao-com-a-api.md)
* [Testes E2E](docs/06-testes-e2e.md)
* [Como rodar](docs/07-como-rodar.md)
* [O script run.sh](docs/08-script-run.md)
