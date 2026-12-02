# 4. Telas

São oito rotas no total. A tabela abaixo liga cada URL ao arquivo que a desenha.

| URL | Arquivo | O que faz |
| --- | --- | --- |
| `/` | `src/views/DashboardView.vue` | Indicadores e gráficos |
| `/tccs` | `src/views/TccsView.vue` | Lista de TCCs com busca, filtros, status e PDF |
| `/tccs/novo` | `src/views/TccFormView.vue` | Cadastro de TCC |
| `/tccs/:id/editar` | `src/views/TccFormView.vue` | Edição do mesmo TCC |
| `/alunos` | `src/views/AlunosView.vue` | Lista de alunos |
| `/professores` | `src/views/ProfessoresView.vue` | Lista de professores |
| `/cursos` | `src/views/CursosView.vue` | Lista de cursos |
| `/departamentos` | `src/views/DepartamentosView.vue` | Lista de departamentos |
| `/unidades-academicas` | `src/views/UnidadesAcademicasView.vue` | Lista de unidades acadêmicas |

## Dashboard

![Dashboard](imagens/dashboard.png)

Cinco cartões no topo com o total e a contagem por status. Oito gráficos abaixo: status, tipo, idioma, semestre de defesa, dez orientadores com mais TCCs, dez cursos com mais TCCs, departamento do orientador e unidade acadêmica.

Tudo vem de uma única chamada ao endpoint `/api/tccs/estatisticas/`. O botão `Atualizar` refaz essa chamada.

## Lista de TCCs

![Lista de TCCs](imagens/lista-tccs.png)

É a tela mais completa do sistema:

* **Busca** por título ou resumo, enviada ao backend em `?search=`.
* **Filtros** de status e de tipo, aplicados no navegador sobre a lista já carregada.
* **Etiqueta colorida** com o status atual, e logo abaixo o **select que troca o status** sem sair da tela.
* **Coluna Arquivo** com o link `Abrir PDF` quando o TCC tem arquivo, ou o texto `sem arquivo` quando não tem.
* **Botões Editar e Excluir** em cada linha. A exclusão pede confirmação.

## Formulário de TCC

![Formulário de TCC](imagens/formulario-tcc.png)

O mesmo arquivo atende cadastro e edição. A diferença é a rota: quando ela traz um `:id`, o formulário carrega o TCC existente e envia `PATCH` em vez de `POST`.

Campos: título, resumo, palavras-chave, tipo, idioma, semestre de defesa, status, aluno, orientador, coorientador, presidente da banca, primeiro membro, segundo membro e o arquivo PDF.

O campo de arquivo aceita apenas `application/pdf`. Se o usuário escolher outro tipo, aparece um aviso vermelho e a seleção é desfeita. Em modo de edição, se já existe arquivo, um link permite abrir o PDF atual.

## Telas de entidades simples

![Lista de alunos](imagens/lista-alunos.png)

Alunos, Professores, Cursos, Departamentos e Unidades Acadêmicas usam o mesmo componente, o `src/components/ListaEntidade.vue`. Cada tela só informa três coisas: o título, as colunas e a função que busca os dados.

Isso faz com que cinco telas custem poucas linhas cada uma. Por exemplo, `CursosView.vue` tem menos de trinta linhas no total.

As chaves estrangeiras aparecem com nome, não com número. A tela busca a lista relacionada e monta um mapa de `id` para texto, por exemplo o curso do aluno ou o departamento do professor.
