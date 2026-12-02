# 6. Testes E2E

E2E quer dizer ponta a ponta. O teste abre um navegador de verdade, clica como um usuário e confere o que aparece na tela. Nada é simulado: o Vue roda de verdade e o Django responde de verdade.

A ferramenta é o **Playwright**, configurado em `playwright.config.js`.

## Como rodar

Com o Django no ar em `http://127.0.0.1:8000`:

```bash
npx playwright install chromium   # só na primeira vez
npm run test:e2e
```

O Playwright sobe o `npm run dev` sozinho se ele ainda não estiver rodando. Para acompanhar em modo visual, use `npm run test:e2e:ui`.

## Os arquivos

| Arquivo | Cobre |
| --- | --- |
| `e2e/apoio.js` | Funções de apoio: gera o PDF de teste, confere se o backend está no ar, escolhe a primeira opção de um select |
| `e2e/listagem-e-busca.spec.js` | Listagem, busca e navegação |
| `e2e/cadastro-upload-status.spec.js` | Cadastro, upload, troca de status, edição e exclusão |
| `e2e/dashboard.spec.js` | Indicadores, gráficos e ausência de erro |

## Os quinze testes

**Listagem e busca**

1. O backend responde e já tem dados.
2. A lista de TCCs carrega e a busca por título filtra.
3. O filtro de status reduz a lista, e toda linha restante mostra o status escolhido.
4. A busca de alunos usa o filtro do backend.
5. A busca de professores funciona.
6. Cursos, departamentos e unidades listam, e um termo inexistente mostra a mensagem de lista vazia.
7. O menu lateral navega entre as sete telas e o título confere em cada uma.

**Cadastro, upload e status**

8. Cadastra um TCC preenchendo todos os campos e anexando um PDF, e confere que ele aparece na busca.
9. Abre o link do PDF na listagem e confere que a resposta é `200` com `content-type` de PDF.
10. Troca o status pela listagem, confere a etiqueta e recarrega a página para provar que gravou no banco.
11. Edita o TCC cadastrado.
12. Exclui o TCC criado, para o banco voltar ao estado anterior.

**Dashboard**

13. Os indicadores batem com o que a API devolve em `/api/tccs/estatisticas/`.
14. Os oito gráficos são desenhados e o canvas tem largura maior que zero.
15. A tela não registra nenhum erro de console nem resposta de API com status 400 ou acima.

## O PDF de teste

Em vez de versionar um arquivo binário no repositório, a função `pdfDeTeste` em `e2e/apoio.js` monta um PDF mínimo e válido em memória, como texto, e entrega esse buffer para o `setInputFiles` do Playwright.

## O resultado

```
Running 15 tests using 1 worker
  ✓ 15 passed (8.4s)
```

## Um detalhe que vale conhecer

Os testes de cadastro rodam em modo `serial`, ou seja, em ordem e sem paralelismo. Eles compartilham o mesmo TCC: um cria, os seguintes usam, o último apaga. Se rodassem em paralelo, um poderia apagar o que o outro ainda estivesse usando.

Pelo mesmo motivo, antes de clicar em `Editar` o teste espera a linha certa aparecer. A busca tem um atraso de 350 milissegundos, e sem essa espera o clique cairia na linha errada.
