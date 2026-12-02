# 1. Visão geral

## O problema

O trabalho pede o front-end de um sistema de Gestão de TCCs. O backend já existe e foi entregue pronto pelo professor, feito em Django REST Framework. Nosso papel foi construir a interface que consome essa API.

## A tecnologia escolhida

**Vue.js 3**, com estas ferramentas em volta:

| Ferramenta | Para que serve |
| --- | --- |
| Vue 3 (Composition API, `<script setup>`) | Montar os componentes de tela |
| Vite | Servidor de desenvolvimento e build de produção |
| Vue Router | Trocar de tela sem recarregar a página |
| Chart.js | Desenhar os gráficos do dashboard |
| Playwright | Testes de ponta a ponta no navegador |

Não usamos Pinia nem Vuex. O projeto é pequeno e cada tela busca seus próprios dados na API, então um gerenciador de estado global seria peso desnecessário.

Não usamos biblioteca de componentes prontos (Vuetify, PrimeVue). O CSS é nosso, em um arquivo único, o que deixa o projeto leve e fácil de ler.

## As decisões importantes

**Proxy em vez de CORS.** O Vite recebe as chamadas para `/api` e `/media` e repassa para `http://127.0.0.1:8000`. Para o navegador, tudo vem do mesmo endereço. Isso evita CORS e evita URL fixa espalhada pelo código.

**Um único arquivo fala HTTP.** Só o `src/api/client.js` usa `fetch`. Se a API mudar de endereço ou de formato, mexemos em um lugar só.

**Busca no backend quando existe, no navegador quando não existe.** O DRF só tem filtro de busca (`?search=`) em Alunos, Professores e TCCs. Nas outras entidades (Cursos, Departamentos e Unidades Acadêmicas) a lista é pequena, então filtramos em memória no próprio navegador.

**Upload com FormData.** O campo `arquivo` do TCC é um PDF. Arquivo não vai em JSON, então o formulário monta um `FormData` e envia como `multipart/form-data`.

## O que foi entregue

Sete telas, uma para cada entidade mais o dashboard, mais o formulário de TCC que serve tanto para cadastrar quanto para editar. Quinze testes E2E cobrindo listagem, busca, cadastro, upload, troca de status, edição, exclusão e dashboard.
