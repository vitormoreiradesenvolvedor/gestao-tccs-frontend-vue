# 5. Integração com a API

## O arquivo central

Todo acesso ao backend passa por `src/api/client.js`. Nenhum componente chama `fetch` direto.

Dentro dele existe uma função `recurso(nome)` que devolve sempre os mesmos cinco métodos. Isso funciona porque o `DefaultRouter` do Django REST Framework cria o mesmo conjunto de rotas para cada entidade.

```js
const cursos = recurso('cursos')

cursos.listar()                  // GET    /api/cursos/
cursos.listar({ search: 'com' }) // GET    /api/cursos/?search=com
cursos.buscarPorId(3)            // GET    /api/cursos/3/
cursos.criar({ ... })            // POST   /api/cursos/
cursos.atualizarParcial(3, {...})// PATCH  /api/cursos/3/
cursos.remover(3)                // DELETE /api/cursos/3/
```

O objeto `tccs` reaproveita esses métodos e acrescenta três:

```js
tccs.criarComArquivo(formData)       // POST  /api/tccs/        multipart
tccs.atualizarComArquivo(id, form)   // PATCH /api/tccs/{id}/   multipart
tccs.alterarStatus(id, '2')          // PATCH /api/tccs/{id}/   JSON
tccs.estatisticas()                  // GET   /api/tccs/estatisticas/
```

## Endpoints usados

| Endpoint | Usado em |
| --- | --- |
| `GET /api/unidades-academicas/` | Tela de unidades e tela de departamentos |
| `GET /api/departamentos/` | Tela de departamentos e tela de professores |
| `GET /api/cursos/` | Tela de cursos e tela de alunos |
| `GET /api/alunos/` e `?search=` | Tela de alunos, lista de TCCs e formulário |
| `GET /api/professores/` e `?search=` | Tela de professores, lista de TCCs e formulário |
| `GET /api/tccs/` e `?search=` | Lista de TCCs |
| `GET /api/tccs/{id}/` | Formulário em modo de edição |
| `POST /api/tccs/` | Cadastro de TCC |
| `PATCH /api/tccs/{id}/` | Edição e troca de status |
| `DELETE /api/tccs/{id}/` | Exclusão na listagem |
| `GET /api/tccs/estatisticas/` | Dashboard |

## O proxy, e por que não existe CORS aqui

Em `vite.config.js`:

```js
server: {
  host: '127.0.0.1',
  port: 5173,
  proxy: {
    '/api':   { target: 'http://127.0.0.1:8000', changeOrigin: true },
    '/media': { target: 'http://127.0.0.1:8000', changeOrigin: true }
  }
}
```

Para o navegador, a chamada vai para `http://127.0.0.1:5173/api/tccs/`, ou seja, o mesmo endereço da página. Quem repassa para o Django é o Vite. Resultado: nenhuma requisição entre origens diferentes, nenhum endereço de backend escrito dentro dos componentes, e para apontar para outro servidor basta trocar uma linha.

Se for preciso apontar direto para outra URL, existe a variável `VITE_API_BASE`, lida no topo do `client.js`.

## Upload de PDF

Arquivo não cabe em JSON. O formulário monta um `FormData`:

```js
const dados = new FormData()
dados.append('titulo', 'Meu TCC')
dados.append('aluno', 3)
dados.append('arquivo', arquivoEscolhido)   // o File do input
```

Dois detalhes que fazem diferença:

1. **Não definimos `Content-Type`.** Se definirmos `multipart/form-data` na mão, o navegador não coloca o `boundary` e o Django rejeita. Deixando em branco, o navegador monta o cabeçalho correto sozinho.
2. **Campos vazios são omitidos.** O `coorientador` e o `semestre_letivo_defesa` aceitam nulo no backend, mas uma string vazia dentro de um `FormData` vira erro de validação. Por isso o `montarFormData` ignora valores vazios.

## Tratamento de erro

A função `request` dentro do `client.js` confere `response.ok`. Quando a resposta falha, ela tenta ler o corpo JSON do DRF, que normalmente diz qual campo deu problema, e lança um `Error` com esse texto. Cada tela captura esse erro e mostra um aviso vermelho em vez de quebrar.

## Detalhes do backend que mudaram o front

* **Não existe paginação.** As listas chegam como array puro, então não foi preciso montar paginação.
* **Chaves estrangeiras são números.** O serializer usa `fields = '__all__'` sem aninhar, então cada tela busca a lista relacionada e monta um mapa de `id` para nome.
* **Alguns campos já vêm traduzidos.** O serializer de TCC inclui `status_display`, `tipo_display` e `idioma_display`, e usamos esses valores direto.
* **Busca só existe em três entidades.** Alunos, Professores e TCCs têm `SearchFilter`. As demais são filtradas no navegador.
* **Não há login.** O enunciado dispensa autenticação, então o `client.js` não envia token nem cabeçalho de sessão.
