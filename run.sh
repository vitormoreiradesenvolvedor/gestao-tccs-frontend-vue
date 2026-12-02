#!/usr/bin/env bash
#
# run.sh
#
# Sobe o projeto inteiro (backend Django + front-end Vue) com um comando so,
# e derruba tudo junto quando voce aperta Ctrl+C.
#
# Uso:
#   ./run.sh              sobe backend e front
#   ./run.sh --reset      apaga o banco e popula de novo antes de subir
#   ./run.sh --e2e        sobe tudo, roda os testes E2E e encerra
#   ./run.sh --ajuda      mostra as opcoes
#
# Variaveis de ambiente aceitas:
#   BACKEND_DIR   pasta onde o backend fica (padrao: ./backend)
#   PORTA_API     porta do Django        (padrao: 8000)
#   PORTA_WEB     porta do Vite          (padrao: 5173)
#   ADMIN_USER    usuario do admin       (padrao: admin)
#   ADMIN_SENHA   senha do admin         (padrao: admin123)

set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$RAIZ"

BACKEND_REPO="https://github.com/ufla-prog-web/projeto-gestao-tccs"
BACKEND_DIR="${BACKEND_DIR:-$RAIZ/backend}"
PORTA_API="${PORTA_API:-8000}"
PORTA_WEB="${PORTA_WEB:-5173}"
ADMIN_USER="${ADMIN_USER:-admin}"
ADMIN_SENHA="${ADMIN_SENHA:-admin123}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@example.com}"
LOGS="$RAIZ/.run-logs"

RESETAR=0
RODAR_E2E=0

for argumento in "$@"; do
  case "$argumento" in
    --reset)  RESETAR=1 ;;
    --e2e)    RODAR_E2E=1 ;;
    --ajuda|-h|--help)
      # Imprime o bloco de comentarios do topo, sem o '#', e para no primeiro
      # trecho de codigo. Assim a ajuda nunca sai do passo com o arquivo.
      awk 'NR>2 { if (/^#/) { sub(/^# ?/, ""); print } else { exit } }' "${BASH_SOURCE[0]}"
      exit 0
      ;;
    *)
      echo "Opcao desconhecida: $argumento (use --ajuda)" >&2
      exit 1
      ;;
  esac
done

# ----------------------------------------------------------------------------
# Cores (desligadas quando a saida nao e um terminal)
# ----------------------------------------------------------------------------
if [ -t 1 ]; then
  AZUL=$'\033[1;34m'; VERDE=$'\033[1;32m'; AMARELO=$'\033[1;33m'
  VERMELHO=$'\033[1;31m'; CINZA=$'\033[0;90m'; FORTE=$'\033[1m'; FIM=$'\033[0m'
else
  AZUL=''; VERDE=''; AMARELO=''; VERMELHO=''; CINZA=''; FORTE=''; FIM=''
fi

passo()  { printf '%s>>%s %s\n' "$AZUL" "$FIM" "$1"; }
ok()     { printf '%s ok%s %s\n' "$VERDE" "$FIM" "$1"; }
alerta() { printf '%s !!%s %s\n' "$AMARELO" "$FIM" "$1"; }
erro()   { printf '%sERRO%s %s\n' "$VERMELHO" "$FIM" "$1" >&2; }

# ----------------------------------------------------------------------------
# Encerramento: um Ctrl+C derruba backend e front juntos
# ----------------------------------------------------------------------------
PID_API=""
PID_WEB=""
ENCERRANDO=0

# O runserver do Django cria um processo filho para o autoreload, entao nao basta
# matar o PID principal. Esta funcao desce a arvore de processos e derruba todos.
listar_arvore() {
  local pid="$1" filho
  for filho in $(pgrep -P "$pid" 2>/dev/null || true); do
    listar_arvore "$filho"
  done
  echo "$pid"
}

matar_arvore() {
  local pid="$1" alvos
  [ -z "$pid" ] && return 0
  kill -0 "$pid" 2>/dev/null || return 0

  alvos="$(listar_arvore "$pid")"
  # shellcheck disable=SC2086
  kill -TERM $alvos 2>/dev/null || true

  for _ in 1 2 3 4 5 6 7 8 9 10; do
    kill -0 "$pid" 2>/dev/null || return 0
    sleep 0.3
  done

  # shellcheck disable=SC2086
  kill -KILL $alvos 2>/dev/null || true
}

encerrar() {
  [ "$ENCERRANDO" = "1" ] && return
  ENCERRANDO=1
  # Se nada chegou a subir, sai calado em vez de anunciar um encerramento vazio.
  [ -z "$PID_API$PID_WEB" ] && return
  printf '\n'
  passo "Encerrando..."
  matar_arvore "$PID_WEB"; [ -n "$PID_WEB" ] && ok "front-end parado"
  matar_arvore "$PID_API"; [ -n "$PID_API" ] && ok "backend parado"
  printf '%sAte a proxima.%s\n' "$CINZA" "$FIM"
}

# Ctrl+C (INT) e TERM saem na hora. O EXIT cobre qualquer outra forma de sair.
trap 'encerrar; exit 0' INT TERM
trap encerrar EXIT

# ----------------------------------------------------------------------------
# Conferencias iniciais
# ----------------------------------------------------------------------------
for programa in git python3 node npm curl; do
  command -v "$programa" >/dev/null 2>&1 || { erro "'$programa' nao encontrado no PATH."; exit 1; }
done

porta_ocupada() {
  curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$1/" && return 0
  return 1
}

if porta_ocupada "$PORTA_API"; then
  erro "A porta $PORTA_API ja esta em uso. Pare o outro processo ou rode: PORTA_API=8001 ./run.sh"
  exit 1
fi
if porta_ocupada "$PORTA_WEB"; then
  erro "A porta $PORTA_WEB ja esta em uso. Pare o outro processo ou rode: PORTA_WEB=5174 ./run.sh"
  exit 1
fi

mkdir -p "$LOGS"

# ----------------------------------------------------------------------------
# Backend: clona, instala e prepara o banco na primeira execucao
# ----------------------------------------------------------------------------
PRIMEIRA_VEZ=0

if [ ! -d "$BACKEND_DIR" ]; then
  passo "Baixando o backend do professor em $BACKEND_DIR"
  git clone --depth 1 "$BACKEND_REPO" "$BACKEND_DIR" >"$LOGS/clone.log" 2>&1 \
    || { erro "Falha ao clonar o backend. Veja $LOGS/clone.log"; exit 1; }
  PRIMEIRA_VEZ=1
  ok "backend baixado"
fi

PY="$BACKEND_DIR/venv/bin/python"
PIP="$BACKEND_DIR/venv/bin/pip"

if [ ! -x "$PY" ]; then
  passo "Criando o ambiente virtual do Python"
  python3 -m venv "$BACKEND_DIR/venv" >"$LOGS/venv.log" 2>&1
  passo "Instalando as dependencias do Django (demora um pouco na primeira vez)"
  "$PIP" install -q -r "$BACKEND_DIR/requirements.txt" >"$LOGS/pip.log" 2>&1 \
    || { erro "Falha no pip install. Veja $LOGS/pip.log"; exit 1; }
  PRIMEIRA_VEZ=1
  ok "dependencias do backend instaladas"
fi

passo "Aplicando as migracoes do banco"
( cd "$BACKEND_DIR" && "$PY" manage.py migrate ) >"$LOGS/migrate.log" 2>&1 \
  || { erro "Falha no migrate. Veja $LOGS/migrate.log"; exit 1; }
ok "banco em dia"

if [ "$PRIMEIRA_VEZ" = "1" ] || [ "$RESETAR" = "1" ]; then
  passo "Populando o banco com os dados de exemplo (load.py)"
  ( cd "$BACKEND_DIR" && "$PY" load.py ) >"$LOGS/seed.log" 2>&1 \
    || { erro "Falha ao popular o banco. Veja $LOGS/seed.log"; exit 1; }
  ok "banco populado"
fi

# Cria o superusuario do Django admin. Se ja existir, o comando falha e seguimos.
( cd "$BACKEND_DIR" && DJANGO_SUPERUSER_PASSWORD="$ADMIN_SENHA" \
  "$PY" manage.py createsuperuser --noinput \
  --username "$ADMIN_USER" --email "$ADMIN_EMAIL" ) >"$LOGS/superuser.log" 2>&1 || true

# ----------------------------------------------------------------------------
# Front-end: instala as dependencias na primeira execucao
# ----------------------------------------------------------------------------
if [ ! -d "$RAIZ/node_modules" ]; then
  passo "Instalando as dependencias do front-end (demora um pouco na primeira vez)"
  npm install --no-fund --no-audit >"$LOGS/npm-install.log" 2>&1 \
    || { erro "Falha no npm install. Veja $LOGS/npm-install.log"; exit 1; }
  ok "dependencias do front instaladas"
fi

# ----------------------------------------------------------------------------
# Sobe os dois servicos
# ----------------------------------------------------------------------------
esperar_resposta() {
  local url="$1" nome="$2" tentativas="${3:-60}"
  for _ in $(seq 1 "$tentativas"); do
    curl -s -o /dev/null --max-time 2 "$url" && return 0
    sleep 0.5
  done
  erro "$nome nao respondeu em $url"
  return 1
}

passo "Subindo o backend Django na porta $PORTA_API"
# O 'exec' dentro do subshell faz com que $! seja o processo do Django em si.
( cd "$BACKEND_DIR" && exec "$PY" manage.py runserver "127.0.0.1:$PORTA_API" \
  >"$LOGS/django.log" 2>&1 ) &
PID_API=$!
esperar_resposta "http://127.0.0.1:$PORTA_API/api/tccs/" "O backend" \
  || { erro "Veja $LOGS/django.log"; exit 1; }
ok "backend no ar"

passo "Subindo o front-end Vue na porta $PORTA_WEB"
( exec "$RAIZ/node_modules/.bin/vite" --host 127.0.0.1 --port "$PORTA_WEB" --strictPort \
  >"$LOGS/vite.log" 2>&1 ) &
PID_WEB=$!
esperar_resposta "http://127.0.0.1:$PORTA_WEB/" "O front-end" \
  || { erro "Veja $LOGS/vite.log"; exit 1; }
ok "front-end no ar"

TOTAL_TCCS=$(curl -s "http://127.0.0.1:$PORTA_API/api/tccs/estatisticas/" \
  | sed -n 's/.*"total_geral":\([0-9]*\).*/\1/p')

# ----------------------------------------------------------------------------
# Painel de informacoes
# ----------------------------------------------------------------------------
linha() { printf '%s%s%s\n' "$CINZA" "--------------------------------------------------------------------------" "$FIM"; }

cat <<BANNER

${FORTE}  GESTAO DE TCCs  ${FIM}${CINZA}GAC116 Programacao Web, front-end em Vue.js${FIM}
BANNER
linha
cat <<BANNER
${FORTE}ENDERECOS${FIM}
  Aplicacao (use este)   ${VERDE}http://127.0.0.1:$PORTA_WEB${FIM}
  API do Django          http://127.0.0.1:$PORTA_API/api/
  Admin do Django        http://127.0.0.1:$PORTA_API/admin/

${FORTE}CREDENCIAIS${FIM}
  A aplicacao ${FORTE}nao tem login${FIM}. O enunciado dispensa autenticacao.
  O admin do Django existe so para espiar o banco:
    usuario  ${FORTE}$ADMIN_USER${FIM}
    senha    ${FORTE}$ADMIN_SENHA${FIM}
  (troque com: ADMIN_USER=x ADMIN_SENHA=y ./run.sh)

${FORTE}ESTADO AGORA${FIM}
  TCCs no banco          ${TOTAL_TCCS:-?}
  Banco de dados         $BACKEND_DIR/db.sqlite3
  PDFs enviados          $BACKEND_DIR/media/tccs/
  Logs desta execucao    $LOGS/

${FORTE}AS 8 TELAS${FIM}
  /                      Dashboard, 5 indicadores e 8 graficos
  /tccs                  Lista de TCCs: busca, filtros, status, PDF
  /tccs/novo             Cadastro de TCC com upload de PDF
  /tccs/{id}/editar      Edicao do mesmo TCC
  /alunos                Lista de alunos, busca no backend
  /professores           Lista de professores, busca no backend
  /cursos                Lista de cursos, busca local
  /departamentos         Lista de departamentos, busca local
  /unidades-academicas   Lista de unidades academicas, busca local

${FORTE}COMO VALIDAR CADA CRITERIO DA NOTA${FIM}
  Listagem e busca (10%)   /alunos, digite um nome. A chamada vai com ?search=
  Cadastro de TCC (10%)    /tccs, botao "Cadastrar TCC", preencha e salve
  Alterar status (10%)     /tccs, o select na coluna Status, muda na hora
  Upload de PDF (10%)      No cadastro, anexe um PDF. Depois clique "Abrir PDF" na lista
  Interface e UX (10%)     Menu lateral, etiquetas coloridas, filtros, avisos
  Complexidade (30%)       Dashboard, edicao, exclusao, proxy Vite, 15 testes E2E

${FORTE}ONDE FICA CADA COISA NO CODIGO${FIM}
  Paginas                src/views/
  Pecas reaproveitadas   src/components/
  Toda a conversa HTTP   src/api/client.js        (unico arquivo com fetch)
  Rotas                  src/router/index.js
  CSS                    src/assets/estilos.css
  Testes E2E             e2e/
  Documentacao completa  docs/

${FORTE}TESTES E2E${FIM}
  Em outro terminal, com este aqui rodando:
    npm run test:e2e        15 testes, cerca de 9 segundos
    npm run test:e2e:ui     o mesmo, em modo visual
  Ou de uma vez so:  ./run.sh --e2e

${FORTE}OUTROS COMANDOS${FIM}
  ./run.sh --reset       apaga e popula o banco de novo antes de subir
  npm run build          gera a pasta dist/ de producao
  tail -f $LOGS/django.log
BANNER
linha
printf '%sPressione Ctrl+C para derrubar o backend e o front juntos.%s\n\n' "$FORTE" "$FIM"

# ----------------------------------------------------------------------------
# Modo --e2e: roda os testes e sai
# ----------------------------------------------------------------------------
if [ "$RODAR_E2E" = "1" ]; then
  passo "Rodando os testes E2E"
  if npx playwright test; then
    ok "todos os testes passaram"
    exit 0
  else
    erro "algum teste falhou"
    exit 1
  fi
fi

# ----------------------------------------------------------------------------
# Fica no ar ate o Ctrl+C
# ----------------------------------------------------------------------------
while kill -0 "$PID_API" 2>/dev/null && kill -0 "$PID_WEB" 2>/dev/null; do
  sleep 1
done

# So chega aqui se um servico morreu por conta propria, nao pelo Ctrl+C.
if [ "$ENCERRANDO" = "0" ]; then
  alerta "Um dos servicos caiu sozinho. Veja os logs em $LOGS/"
  exit 1
fi
