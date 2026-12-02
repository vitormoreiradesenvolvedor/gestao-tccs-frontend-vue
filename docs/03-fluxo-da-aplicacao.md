# 3. Fluxo da aplicação

## O caminho de qualquer tela

```
Navegador abre uma URL
        ↓
index.html carrega src/main.js
        ↓
main.js cria o app Vue, liga o router e o CSS
        ↓
App.vue desenha o menu lateral e reserva o espaço do conteúdo
        ↓
router/index.js olha a URL e escolhe a tela de src/views/
        ↓
A tela chama src/api/client.js no onMounted
        ↓
client.js faz fetch em /api/...
        ↓
Vite repassa para o Django em 127.0.0.1:8000
        ↓
A resposta volta, a tela guarda em um ref e o Vue redesenha
```

A regra é sempre a mesma: **a tela nunca fala com o Django direto, ela pede para o `client.js`**.

## Exemplo 1: abrir a lista de alunos

1. O usuário clica em `Alunos` no menu lateral, que está em `src/App.vue`.
2. O Vue Router troca a URL para `/alunos` e monta `src/views/AlunosView.vue`.
3. `AlunosView.vue` passa a função `carregar` para o componente `ListaEntidade`.
4. `ListaEntidade` roda essa função no `onMounted`.
5. A função chama `alunos.listar()` e `cursos.listar()` ao mesmo tempo, usando `Promise.all`.
6. O `client.js` faz `GET /api/alunos/` e `GET /api/cursos/`.
7. A lista de cursos vira um mapa `id` para `nome`, porque a API devolve o curso do aluno como número.
8. `ListaEntidade` desenha a tabela.

## Exemplo 2: buscar um aluno

1. O usuário digita no campo de busca de `ListaEntidade`.
2. Como essa tela usa busca no servidor, um temporizador de 350 milissegundos espera o usuário parar de digitar. Isso evita uma chamada por tecla.
3. Passados os 350 milissegundos, a função `carregar` roda de novo, agora com o texto digitado.
4. O `client.js` monta `GET /api/alunos/?search=maria`.
5. O DRF filtra por nome e matrícula e devolve só o que casa.

Nas telas de Cursos, Departamentos e Unidades Acadêmicas não existe esse filtro no backend, então o `ListaEntidade` filtra a lista que já está na memória, sem nova chamada.

## Exemplo 3: cadastrar um TCC com PDF

1. O usuário clica em `Cadastrar TCC` e cai em `src/views/TccFormView.vue`.
2. No `onMounted`, a tela busca a lista de alunos e a de professores para preencher os selects.
3. O usuário preenche os campos e escolhe um arquivo.
4. A função `selecionarArquivo` confere se o tipo é `application/pdf`. Se não for, avisa e limpa o campo.
5. No envio, a função `montarFormData` cria um `FormData`, coloca cada campo preenchido e anexa o arquivo.
6. O `client.js` faz `POST /api/tccs/` com esse `FormData`. O cabeçalho `Content-Type` não é definido na mão de propósito, porque o navegador precisa gerar o `boundary` do multipart.
7. Com sucesso, o router volta para `/tccs`.

## Exemplo 4: alterar o status na listagem

1. Cada linha da tabela de TCCs tem um select com os quatro status.
2. Ao trocar, a tela chama `tccs.alterarStatus(id, novoStatus)`.
3. O `client.js` faz `PATCH /api/tccs/{id}/` com `{"status": "2"}` em JSON. Usamos PATCH porque só um campo muda.
4. A resposta do DRF já traz o objeto atualizado, inclusive o `status_display`. A linha é atualizada com `Object.assign`, sem recarregar a lista inteira.
5. Uma mensagem verde confirma a troca.

## Exemplo 5: abrir o dashboard

1. `src/views/DashboardView.vue` chama `tccs.estatisticas()` no `onMounted`.
2. O `client.js` faz `GET /api/tccs/estatisticas/`.
3. A resposta é um objeto de agregados, no formato `{ "Aprovado": 27, "Enviado": 29 }`.
4. Os cinco cartões de cima leem `total_geral` e `por_status`.
5. Cada gráfico recebe um desses objetos e o componente `GraficoChartJs` transforma as chaves em rótulos e os valores em barras ou fatias.
6. Nos agregados com muitas chaves, como orientadores e cursos, mostramos apenas os dez maiores.
