<script setup>
import { computed, onMounted, ref, watch } from 'vue'

// Tabela com busca usada pelas cinco telas de entidade simples
// (Alunos, Professores, Cursos, Departamentos, Unidades Academicas).
// Serve so para listar e buscar, nao faz cadastro.
const props = defineProps({
  titulo: { type: String, required: true },
  descricao: { type: String, default: '' },
  // Funcao que devolve as linhas. Recebe o texto buscado quando a busca e no servidor.
  carregar: { type: Function, required: true },
  // Colunas: { chave, rotulo, formatar? }
  colunas: { type: Array, required: true },
  // true  -> manda ?search= para o DRF (Alunos e Professores tem SearchFilter)
  // false -> filtra no navegador (Cursos, Departamentos e Unidades nao tem SearchFilter)
  buscaNoServidor: { type: Boolean, default: false },
  camposBuscaLocal: { type: Array, default: () => [] }
})

const linhas = ref([])
const busca = ref('')
const carregando = ref(false)
const erro = ref('')

async function buscarDados() {
  carregando.value = true
  erro.value = ''
  try {
    linhas.value = await props.carregar(props.buscaNoServidor ? busca.value.trim() : '')
  } catch (e) {
    erro.value = `Nao foi possivel carregar os dados: ${e.message}`
    linhas.value = []
  } finally {
    carregando.value = false
  }
}

// Busca no servidor: espera 350ms para nao disparar uma chamada por tecla digitada.
let temporizador
watch(busca, () => {
  if (!props.buscaNoServidor) return
  clearTimeout(temporizador)
  temporizador = setTimeout(buscarDados, 350)
})

const linhasVisiveis = computed(() => {
  if (props.buscaNoServidor) return linhas.value
  const termo = busca.value.trim().toLowerCase()
  if (!termo) return linhas.value
  const campos = props.camposBuscaLocal.length
    ? props.camposBuscaLocal
    : props.colunas.map((coluna) => coluna.chave)
  return linhas.value.filter((linha) =>
    campos.some((campo) => String(linha[campo] ?? '').toLowerCase().includes(termo))
  )
})

function conteudo(linha, coluna) {
  return coluna.formatar ? coluna.formatar(linha) : (linha[coluna.chave] ?? '-')
}

onMounted(buscarDados)
</script>

<template>
  <div>
    <header class="cabecalho-pagina">
      <div>
        <h1>{{ props.titulo }}</h1>
        <p class="subtitulo">{{ props.descricao }}</p>
      </div>
      <p class="subtitulo" data-testid="total-registros">
        {{ linhasVisiveis.length }} registro(s)
      </p>
    </header>

    <section class="cartao">
      <div class="barra-filtros">
        <div class="campo largo">
          <label :for="`busca-${props.titulo}`">Buscar</label>
          <input
            :id="`busca-${props.titulo}`"
            v-model="busca"
            type="search"
            placeholder="Digite para filtrar"
            data-testid="campo-busca"
          />
        </div>
        <button class="botao secundario" type="button" @click="buscarDados">Atualizar</button>
      </div>

      <p v-if="erro" class="aviso erro">{{ erro }}</p>
      <p v-if="carregando" class="carregando">Carregando...</p>

      <div v-else class="tabela-rolagem">
        <table class="tabela" data-testid="tabela">
          <thead>
            <tr>
              <th v-for="coluna in props.colunas" :key="coluna.chave">{{ coluna.rotulo }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="linha in linhasVisiveis" :key="linha.id" data-testid="linha">
              <td v-for="coluna in props.colunas" :key="coluna.chave">
                {{ conteudo(linha, coluna) }}
              </td>
            </tr>
          </tbody>
        </table>
        <p v-if="!linhasVisiveis.length" class="vazio" data-testid="lista-vazia">
          Nenhum registro encontrado.
        </p>
      </div>
    </section>
  </div>
</template>
