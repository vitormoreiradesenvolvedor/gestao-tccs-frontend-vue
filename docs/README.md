# Documentação do projeto

Esta pasta explica, de forma simples, como o front-end foi construído e onde cada coisa mora.
Leia na ordem abaixo se for a primeira vez.

1. [Visão geral](01-visao-geral.md): o que é o projeto, qual tecnologia foi usada e por quê.
2. [Estrutura de pastas](02-estrutura-de-pastas.md): o que fica em cada diretório e em cada arquivo.
3. [Fluxo da aplicação](03-fluxo-da-aplicacao.md): o caminho que um clique percorre até virar dado na tela.
4. [Telas](04-telas.md): o que cada tela faz, com imagem.
5. [Integração com a API](05-integracao-com-a-api.md): os endpoints usados e o upload de PDF.
6. [Testes E2E](06-testes-e2e.md): o que é testado e como rodar.
7. [Como rodar](07-como-rodar.md): passo a passo do zero.
8. [O script run.sh](08-script-run.md): subir e descer o projeto inteiro com um comando.

Resumo em uma frase: o Vue mostra as telas, o arquivo `src/api/client.js` conversa com o Django, e tudo o que aparece na tela veio de um endpoint REST.
