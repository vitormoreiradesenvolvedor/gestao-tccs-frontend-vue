# 7. Como rodar do zero

> Atalho: `./run.sh` faz tudo o que esta pagina descreve, de uma vez so.
> Veja [O script run.sh](08-script-run.md). O passo a passo abaixo fica aqui para
> quem quiser entender o que o script faz por baixo, ou rodar na mao.

## O que precisa estar instalado

* Node.js 18 ou mais novo
* Python 3.10 ou mais novo
* Git

## Passo 1: subir o backend

O front não funciona sozinho. Ele precisa da API do professor no ar.

```bash
git clone https://github.com/ufla-prog-web/projeto-gestao-tccs
cd projeto-gestao-tccs

python -m venv venv
source venv/bin/activate        # no Windows: venv\Scripts\activate

pip install -r requirements.txt
python manage.py migrate
python load.py                  # popula com 100 TCCs de exemplo
python manage.py runserver
```

Confira abrindo `http://127.0.0.1:8000/api/tccs/` no navegador. Deve aparecer uma lista em JSON.

Deixe esse terminal aberto.

## Passo 2: subir o front-end

Em outro terminal, na pasta deste repositório:

```bash
npm install
npm run dev
```

Abra `http://127.0.0.1:5173`. O dashboard deve carregar com os gráficos preenchidos.

## Passo 3: rodar os testes

Em um terceiro terminal, com os dois anteriores no ar:

```bash
npx playwright install chromium   # só na primeira vez
npm run test:e2e
```

## Gerar a versão de produção

```bash
npm run build     # gera a pasta dist/
npm run preview   # serve a dist/ para conferir
```

Atenção: o proxy do Vite só existe em desenvolvimento. Ao publicar a pasta `dist/` em um servidor de verdade, é preciso configurar o proxy de `/api` e `/media` no servidor web (Nginx, Apache) ou definir a variável `VITE_API_BASE` com a URL completa da API antes do `npm run build`.

## Problemas comuns

**A tela abre mas mostra "Nao foi possivel carregar".**
O Django não está no ar. Volte ao passo 1 e confira se `http://127.0.0.1:8000/api/tccs/` responde.

**A lista aparece vazia.**
O banco não foi populado. Rode `python load.py` na pasta do backend.

**O link do PDF não abre.**
Os arquivos enviados ficam na pasta `media/` do backend e só são servidos com `DEBUG = True`, que é o padrão do projeto do professor. Confira se o `runserver` ainda está rodando.

**O Playwright reclama que o servidor não subiu.**
Confira se a porta 5173 está livre, ou se outro `npm run dev` já está rodando em outro terminal. O Playwright reaproveita um servidor existente, mas ele precisa estar em `127.0.0.1:5173`.
