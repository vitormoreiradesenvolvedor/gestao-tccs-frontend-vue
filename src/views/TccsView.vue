<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import EtiquetaStatus from '@/components/EtiquetaStatus.vue'
import { alunos, professores, tccs } from '@/api/client'
import { IDIOMAS, STATUS, TIPOS } from '@/api/dominio'

// Tela principal: lista de TCCs com busca no backend, filtros locais,
// troca de status direto na linha e link para o PDF enviado.
const lista = ref([])
const mapaAlunos = ref({})
const mapaProfessores = ref({})

const busca = ref('')
const filtroStatus = ref('')
const filtroTipo = ref('')

const carregando = ref(false)
const erro = ref('')
const mensagem = ref('')
const salvandoStatus = ref(null)

async function carregarTudo() {
  carregando.value = true
  erro.value = ''
  try {
    const [listaTccs, listaAlunos, listaProfessores] = await Promise.all([
      tccs.listar({ search: busca.value.trim() }),
      alunos.listar(),
      professores.listar()
    ])
    lista.value = listaTccs
    mapaAlunos.value = Object.fromEntries(listaAlunos.map((item) => [item.id, item.nome]))
    mapaProfessores.value = Object.fromEntries(listaProfessores.map((item) => [item.id, item.nome]))
  } catch (e) {
    erro.value = `Nao foi possivel carregar os TCCs: ${e.message}`
  } finally {
    carregando.value = false
  }
}

// A busca textual vai para o backend (?search=), por isso o atraso de 350ms.
let temporizador
watch(busca, () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(carregarTudo, 350)
})

// Status e tipo filtram em memoria: a lista ja esta carregada e o backend nao expoe esses filtros.
const listaVisivel = computed(() =>
  lista.value.filter(
    (item) =>
      (!filtroStatus.value || item.status === filtroStatus.value) &&
      (!filtroTipo.value || item.tipo === filtroTipo.value)
  )
)

async function alterarStatus(tcc, novoStatus) {
  if (novoStatus === tcc.status) return
  salvandoStatus.value = tcc.id
  erro.value = ''
  mensagem.value = ''
  try {
    const atualizado = await tccs.alterarStatus(tcc.id, novoStatus)
    Object.assign(tcc, atualizado)
    mensagem.value = `Status do TCC #${tcc.id} alterado para ${atualizado.status_display}.`
  } catch (e) {
    erro.value = `Nao foi possivel alterar o status: ${e.message}`
  } finally {
    salvandoStatus.value = null
  }
}

async function remover(tcc) {
  if (!window.confirm(`Excluir o TCC "${tcc.titulo}"?`)) return
  try {
    await tccs.remover(tcc.id)
    lista.value = lista.value.filter((item) => item.id !== tcc.id)
    mensagem.value = `TCC #${tcc.id} excluido.`
  } catch (e) {
    erro.value = `Nao foi possivel excluir: ${e.message}`
  }
}

function rotuloIdioma(valor) {
  return IDIOMAS.find((item) => item.valor === valor)?.rotulo || valor
}

onMounted(carregarTudo)
</script>

<template>
  <div>
    <header class="cabecalho-pagina">
      <div>
        <h1>TCCs</h1>
        <p class="subtitulo">Listagem, busca, troca de status e arquivo PDF do trabalho.</p>
      </div>
      <RouterLink class="botao" :to="{ name: 'tcc-novo' }" data-testid="botao-novo-tcc">
        Cadastrar TCC
      </RouterLink>
    </header>

    <section class="cartao">
      <div class="barra-filtros">
        <div class="campo largo">
          <label for="busca-tcc">Buscar por título ou resumo</label>
          <input
            id="busca-tcc"
            v-model="busca"
            type="search"
            placeholder="Ex: machine learning"
            data-testid="campo-busca"
          />
        </div>
        <div class="campo">
          <label for="filtro-status">Status</label>
          <select id="filtro-status" v-model="filtroStatus" data-testid="filtro-status">
            <option value="">Todos</option>
            <option v-for="item in STATUS" :key="item.valor" :value="item.valor">
              {{ item.rotulo }}
            </option>
          </select>
        </div>
        <div class="campo">
          <label for="filtro-tipo">Tipo</label>
          <select id="filtro-tipo" v-model="filtroTipo" data-testid="filtro-tipo">
            <option value="">Todos</option>
            <option v-for="item in TIPOS" :key="item.valor" :value="item.valor">
              {{ item.rotulo }}
            </option>
          </select>
        </div>
        <button class="botao secundario" type="button" @click="carregarTudo">Atualizar</button>
      </div>

      <p v-if="erro" class="aviso erro" data-testid="aviso-erro">{{ erro }}</p>
      <p v-if="mensagem" class="aviso ok" data-testid="aviso-ok">{{ mensagem }}</p>
      <p class="subtitulo" data-testid="total-registros">{{ listaVisivel.length }} TCC(s)</p>

      <p v-if="carregando" class="carregando">Carregando...</p>

      <div v-else class="tabela-rolagem">
        <table class="tabela" data-testid="tabela-tccs">
          <thead>
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Aluno</th>
              <th>Orientador</th>
              <th>Tipo</th>
              <th>Idioma</th>
              <th>Semestre</th>
              <th>Status</th>
              <th>Arquivo</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tcc in listaVisivel" :key="tcc.id" data-testid="linha-tcc">
              <td>{{ tcc.id }}</td>
              <td>{{ tcc.titulo }}</td>
              <td>{{ mapaAlunos[tcc.aluno] || tcc.aluno }}</td>
              <td>{{ mapaProfessores[tcc.orientador] || tcc.orientador }}</td>
              <td>{{ tcc.tipo_display }}</td>
              <td>{{ rotuloIdioma(tcc.idioma) }}</td>
              <td>{{ tcc.semestre_letivo_defesa || '-' }}</td>
              <td>
                <div class="celula-status">
                  <EtiquetaStatus :status="tcc.status" />
                  <select
                    :value="tcc.status"
                    :disabled="salvandoStatus === tcc.id"
                    data-testid="select-status"
                    @change="alterarStatus(tcc, $event.target.value)"
                  >
                    <option v-for="item in STATUS" :key="item.valor" :value="item.valor">
                      {{ item.rotulo }}
                    </option>
                  </select>
                </div>
              </td>
              <td>
                <a
                  v-if="tcc.arquivo"
                  :href="tcc.arquivo"
                  target="_blank"
                  rel="noopener"
                  data-testid="link-arquivo"
                >
                  Abrir PDF
                </a>
                <span v-else class="subtitulo">sem arquivo</span>
              </td>
              <td>
                <div class="acoes-linha">
                  <RouterLink
                    class="botao secundario pequeno"
                    :to="{ name: 'tcc-editar', params: { id: tcc.id } }"
                  >
                    Editar
                  </RouterLink>
                  <button class="botao perigo pequeno" type="button" @click="remover(tcc)">
                    Excluir
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-if="!listaVisivel.length" class="vazio" data-testid="lista-vazia">
          Nenhum TCC encontrado.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* A etiqueta mostra o status atual e o select logo abaixo permite trocar na propria linha. */
.celula-status {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-width: 150px;
}

td select { min-width: 146px; }

td .acoes-linha { display: flex; gap: 6px; }

table.tabela td:first-child,
table.tabela td:nth-child(7) { white-space: nowrap; }
</style>
