<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { alunos, professores, tccs } from '@/api/client'
import { IDIOMAS, SEMESTRES, STATUS, TIPOS } from '@/api/dominio'

// Mesma tela serve para cadastrar e para editar: quando a rota traz :id,
// o formulario carrega o TCC existente e envia PATCH em vez de POST.
const route = useRoute()
const router = useRouter()

const id = computed(() => route.params.id)
const editando = computed(() => Boolean(id.value))

const formulario = ref({
  titulo: '',
  resumo: '',
  palavras_chave: '',
  tipo: 'MONOGRAFIA',
  idioma: 'PT',
  aluno: '',
  orientador: '',
  coorientador: '',
  presidente: '',
  primeiro_membro: '',
  segundo_membro: '',
  semestre_letivo_defesa: '',
  status: '0'
})

const arquivo = ref(null)
const arquivoAtual = ref('')
const erroArquivo = ref('')

const listaAlunos = ref([])
const listaProfessores = ref([])

const carregando = ref(true)
const salvando = ref(false)
const erro = ref('')

function selecionarArquivo(evento) {
  const escolhido = evento.target.files?.[0] || null
  erroArquivo.value = ''
  if (escolhido && escolhido.type !== 'application/pdf') {
    erroArquivo.value = 'O arquivo do trabalho precisa ser um PDF.'
    arquivo.value = null
    evento.target.value = ''
    return
  }
  arquivo.value = escolhido
}

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const [resultadoAlunos, resultadoProfessores] = await Promise.all([
      alunos.listar(),
      professores.listar()
    ])
    listaAlunos.value = resultadoAlunos
    listaProfessores.value = resultadoProfessores

    if (editando.value) {
      const tcc = await tccs.buscarPorId(id.value)
      arquivoAtual.value = tcc.arquivo || ''
      Object.keys(formulario.value).forEach((campo) => {
        formulario.value[campo] = tcc[campo] ?? ''
      })
    }
  } catch (e) {
    erro.value = `Nao foi possivel preparar o formulario: ${e.message}`
  } finally {
    carregando.value = false
  }
}

// O upload exige multipart/form-data, por isso tudo vai como FormData.
// Campos vazios sao omitidos para o DRF aceitar os opcionais (coorientador, semestre).
function montarFormData() {
  const dados = new FormData()
  Object.entries(formulario.value).forEach(([campo, valor]) => {
    if (valor === '' || valor == null) return
    dados.append(campo, valor)
  })
  if (arquivo.value) dados.append('arquivo', arquivo.value)
  return dados
}

async function enviar() {
  salvando.value = true
  erro.value = ''
  try {
    const dados = montarFormData()
    const salvo = editando.value
      ? await tccs.atualizarComArquivo(id.value, dados)
      : await tccs.criarComArquivo(dados)
    router.push({ name: 'tccs', query: { salvo: salvo.id } })
  } catch (e) {
    erro.value = `Nao foi possivel salvar o TCC: ${e.message}`
  } finally {
    salvando.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <div>
    <header class="cabecalho-pagina">
      <div>
        <h1>{{ editando ? `Editar TCC #${id}` : 'Cadastrar TCC' }}</h1>
        <p class="subtitulo">
          Dados do trabalho, banca e upload do PDF. Campos marcados com asterisco são obrigatórios.
        </p>
      </div>
      <RouterLink class="botao secundario" :to="{ name: 'tccs' }">Voltar</RouterLink>
    </header>

    <p v-if="erro" class="aviso erro" data-testid="aviso-erro">{{ erro }}</p>
    <p v-if="carregando" class="carregando">Carregando formulário...</p>

    <form v-else class="cartao" data-testid="formulario-tcc" @submit.prevent="enviar">
      <div class="grade-formulario">
        <div class="campo coluna-inteira">
          <label for="titulo">Título *</label>
          <input id="titulo" v-model="formulario.titulo" required data-testid="campo-titulo" />
        </div>

        <div class="campo coluna-inteira">
          <label for="resumo">Resumo *</label>
          <textarea id="resumo" v-model="formulario.resumo" required data-testid="campo-resumo" />
        </div>

        <div class="campo coluna-inteira">
          <label for="palavras">Palavras-chave *</label>
          <input
            id="palavras"
            v-model="formulario.palavras_chave"
            required
            placeholder="separadas por vírgula"
            data-testid="campo-palavras"
          />
        </div>

        <div class="campo">
          <label for="tipo">Tipo *</label>
          <select id="tipo" v-model="formulario.tipo" required data-testid="campo-tipo">
            <option v-for="item in TIPOS" :key="item.valor" :value="item.valor">
              {{ item.rotulo }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="idioma">Idioma *</label>
          <select id="idioma" v-model="formulario.idioma" required data-testid="campo-idioma">
            <option v-for="item in IDIOMAS" :key="item.valor" :value="item.valor">
              {{ item.rotulo }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="semestre">Semestre de defesa</label>
          <select id="semestre" v-model="formulario.semestre_letivo_defesa" data-testid="campo-semestre">
            <option value="">Não definido</option>
            <option v-for="semestre in SEMESTRES" :key="semestre" :value="semestre">
              {{ semestre }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="status">Status *</label>
          <select id="status" v-model="formulario.status" required data-testid="campo-status">
            <option v-for="item in STATUS" :key="item.valor" :value="item.valor">
              {{ item.rotulo }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="aluno">Aluno *</label>
          <select id="aluno" v-model="formulario.aluno" required data-testid="campo-aluno">
            <option value="">Selecione</option>
            <option v-for="item in listaAlunos" :key="item.id" :value="item.id">
              {{ item.nome }} ({{ item.matricula }})
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="orientador">Orientador *</label>
          <select id="orientador" v-model="formulario.orientador" required data-testid="campo-orientador">
            <option value="">Selecione</option>
            <option v-for="item in listaProfessores" :key="item.id" :value="item.id">
              {{ item.nome }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="coorientador">Coorientador</label>
          <select id="coorientador" v-model="formulario.coorientador" data-testid="campo-coorientador">
            <option value="">Nenhum</option>
            <option v-for="item in listaProfessores" :key="item.id" :value="item.id">
              {{ item.nome }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="presidente">Presidente da banca *</label>
          <select id="presidente" v-model="formulario.presidente" required data-testid="campo-presidente">
            <option value="">Selecione</option>
            <option v-for="item in listaProfessores" :key="item.id" :value="item.id">
              {{ item.nome }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="membro1">Primeiro membro *</label>
          <select id="membro1" v-model="formulario.primeiro_membro" required data-testid="campo-membro1">
            <option value="">Selecione</option>
            <option v-for="item in listaProfessores" :key="item.id" :value="item.id">
              {{ item.nome }}
            </option>
          </select>
        </div>

        <div class="campo">
          <label for="membro2">Segundo membro *</label>
          <select id="membro2" v-model="formulario.segundo_membro" required data-testid="campo-membro2">
            <option value="">Selecione</option>
            <option v-for="item in listaProfessores" :key="item.id" :value="item.id">
              {{ item.nome }}
            </option>
          </select>
        </div>

        <div class="campo coluna-inteira">
          <label for="arquivo">Arquivo do trabalho (PDF)</label>
          <input
            id="arquivo"
            type="file"
            accept="application/pdf"
            data-testid="campo-arquivo"
            @change="selecionarArquivo"
          />
          <p v-if="erroArquivo" class="aviso erro">{{ erroArquivo }}</p>
          <p v-else-if="arquivoAtual" class="subtitulo">
            Arquivo atual:
            <a :href="arquivoAtual" target="_blank" rel="noopener">abrir PDF</a>
          </p>
        </div>
      </div>

      <div class="acoes">
        <button class="botao" type="submit" :disabled="salvando" data-testid="botao-salvar">
          {{ salvando ? 'Salvando...' : 'Salvar TCC' }}
        </button>
        <RouterLink class="botao secundario" :to="{ name: 'tccs' }">Cancelar</RouterLink>
      </div>
    </form>
  </div>
</template>

<style scoped>
.acoes {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--cor-borda);
}
</style>
