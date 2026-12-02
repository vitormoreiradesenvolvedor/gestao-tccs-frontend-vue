<script setup>
import { computed, onMounted, ref } from 'vue'
import GraficoChartJs from '@/components/GraficoChartJs.vue'
import { tccs } from '@/api/client'

// Consome /api/tccs/estatisticas/ e desenha os agregados em cartoes e graficos.
const estatisticas = ref(null)
const carregando = ref(true)
const erro = ref('')

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    estatisticas.value = await tccs.estatisticas()
  } catch (e) {
    erro.value = `Nao foi possivel carregar as estatisticas: ${e.message}`
  } finally {
    carregando.value = false
  }
}

// Orientadores e cursos podem ter muitas chaves, entao mostramos apenas os dez maiores.
function dezMaiores(objeto = {}) {
  return Object.fromEntries(
    Object.entries(objeto)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
  )
}

const indicadores = computed(() => {
  const dados = estatisticas.value
  if (!dados) return []
  const status = dados.por_status || {}
  return [
    { rotulo: 'Total de TCCs', valor: dados.total_geral },
    { rotulo: 'Aprovados', valor: status['Aprovado'] || 0 },
    { rotulo: 'Enviados', valor: status['Enviado'] || 0 },
    { rotulo: 'Em elaboração', valor: status['Em Elaboração'] || 0 },
    { rotulo: 'Reprovados', valor: status['Reprovado'] || 0 }
  ]
})

onMounted(carregar)
</script>

<template>
  <div>
    <header class="cabecalho-pagina">
      <div>
        <h1>Dashboard</h1>
        <p class="subtitulo">Números vindos do endpoint de estatísticas do backend.</p>
      </div>
      <button class="botao secundario" type="button" @click="carregar">Atualizar</button>
    </header>

    <p v-if="erro" class="aviso erro" data-testid="aviso-erro">{{ erro }}</p>
    <p v-if="carregando" class="carregando">Carregando estatísticas...</p>

    <template v-else-if="estatisticas">
      <div class="grade-indicadores" data-testid="indicadores">
        <div v-for="item in indicadores" :key="item.rotulo" class="indicador">
          <p class="rotulo">{{ item.rotulo }}</p>
          <p class="valor">{{ item.valor }}</p>
        </div>
      </div>

      <div class="grade-graficos">
        <GraficoChartJs titulo="TCCs por status" :dados="estatisticas.por_status" tipo="doughnut" />
        <GraficoChartJs titulo="TCCs por tipo" :dados="estatisticas.por_tipo" />
        <GraficoChartJs titulo="TCCs por idioma" :dados="estatisticas.por_idioma" tipo="doughnut" />
        <GraficoChartJs titulo="TCCs por semestre de defesa" :dados="estatisticas.por_semestre" />
        <GraficoChartJs
          titulo="Dez orientadores com mais TCCs"
          :dados="dezMaiores(estatisticas.por_orientador)"
          horizontal
        />
        <GraficoChartJs
          titulo="Dez cursos com mais TCCs"
          :dados="dezMaiores(estatisticas.por_curso)"
          horizontal
        />
        <GraficoChartJs
          titulo="TCCs por departamento do orientador"
          :dados="dezMaiores(estatisticas.por_departamento)"
          horizontal
        />
        <GraficoChartJs
          titulo="TCCs por unidade acadêmica"
          :dados="estatisticas.por_unidade_academica"
          horizontal
        />
      </div>
    </template>
  </div>
</template>
