# 8. O script run.sh

Existe para você não precisar lembrar de nada. Um comando sobe o projeto inteiro, um `Ctrl+C` derruba tudo.

```bash
./run.sh
```

## O que ele faz, na ordem

1. Confere se `git`, `python3`, `node`, `npm` e `curl` existem no sistema.
2. Confere se as portas 8000 e 5173 estão livres. Se não estiverem, avisa e para, sem bagunçar o que já estava rodando.
3. Se a pasta `backend/` não existe, clona o repositório do professor dentro dela.
4. Se o ambiente virtual do Python não existe, cria e instala as dependências do Django.
5. Aplica as migrações.
6. Na primeira execução, roda o `load.py` e popula o banco com cem TCCs de exemplo.
7. Cria o superusuário do admin do Django, se ainda não existir.
8. Se `node_modules/` não existe, roda `npm install`.
9. Sobe o Django, espera a API responder de verdade antes de seguir.
10. Sobe o Vite, espera a página responder de verdade.
11. Imprime o painel de informações.
12. Fica esperando. No `Ctrl+C`, derruba os dois e sai.

A primeira execução demora cerca de um minuto, por causa do clone e dos dois instaladores. As seguintes levam poucos segundos, porque o script pula o que já está pronto.

## O painel que aparece no terminal

É aí que mora a gestão do conhecimento. Ele mostra:

* **Endereços**: a aplicação, a API e o admin do Django.
* **Credenciais**: a aplicação não tem login, porque o enunciado dispensa autenticação. O que tem login é o admin do Django, com usuário `admin` e senha `admin123`, útil para espiar o banco direto.
* **Estado agora**: quantos TCCs existem no banco, onde fica o arquivo do banco, onde ficam os PDFs enviados e onde ficam os logs.
* **As oito telas**, uma por linha, com o que cada uma faz.
* **Como validar cada critério da nota**, item por item, com o caminho do clique.
* **Onde fica cada coisa no código**, para você achar o arquivo sem procurar.
* **Como rodar os testes E2E.**

## As opções

| Comando | O que faz |
| --- | --- |
| `./run.sh` | Sobe backend e front |
| `./run.sh --reset` | Apaga o banco e popula de novo antes de subir |
| `./run.sh --e2e` | Sobe tudo, roda os 15 testes E2E e encerra sozinho |
| `./run.sh --ajuda` | Mostra as opções |

## As variáveis de ambiente

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `BACKEND_DIR` | `./backend` | Usar um backend que já está em outra pasta |
| `PORTA_API` | `8000` | Trocar a porta do Django |
| `PORTA_WEB` | `5173` | Trocar a porta do Vite |
| `ADMIN_USER` | `admin` | Trocar o usuário do admin |
| `ADMIN_SENHA` | `admin123` | Trocar a senha do admin |

Exemplo, apontando para um backend que você já tinha clonado e usando outras portas:

```bash
BACKEND_DIR=~/projetos/projeto-gestao-tccs PORTA_API=8001 PORTA_WEB=5174 ./run.sh
```

## Onde ficam os logs

Tudo em `.run-logs/`, uma pasta ignorada pelo git:

| Arquivo | Conteúdo |
| --- | --- |
| `django.log` | Saída do `runserver`, inclusive cada requisição recebida |
| `vite.log` | Saída do servidor de desenvolvimento do front |
| `pip.log`, `npm-install.log` | Instalação das dependências |
| `migrate.log`, `seed.log` | Preparação do banco |
| `clone.log`, `venv.log`, `superuser.log` | O resto da preparação |

Para acompanhar o backend enquanto usa a aplicação:

```bash
tail -f .run-logs/django.log
```

## Dois detalhes de implementação

**Por que o script mata a árvore de processos.** O `runserver` do Django cria um processo filho para recarregar o código quando um arquivo muda. Se o script matasse apenas o processo principal, o filho continuaria segurando a porta 8000 e a próxima execução falharia. Por isso a função `matar_arvore` desce a lista de filhos antes de mandar o sinal.

**Por que ele espera a resposta em vez de dormir.** Depois de subir cada serviço, o script fica consultando a URL até ela responder, com limite de trinta segundos. Um `sleep 5` fixo seria chute: às vezes rápido demais, às vezes lento à toa.

## A pasta backend não vai para o git

O `.gitignore` ignora `backend/` e `.run-logs/`. O backend é o repositório do professor, não é nosso código, e cada pessoa baixa o dele na primeira execução do script.
