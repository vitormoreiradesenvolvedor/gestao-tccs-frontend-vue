<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Chart from 'chart.js/auto'

// Envelope fino em volta do Chart.js. Recebe um objeto { rotulo: numero }
// (formato que o endpoint de estatisticas devolve) e desenha barras ou rosca.
const props = defineProps({
  titulo: { type: String, required: true },
  dados: { type: Object, required: true },
  tipo: { type: String, default: 'bar' },
  horizontal: { type: Boolean, default: false }
})

const PALETA = [
  '#2f5bea', '#1f9254', '#b7791f', '#d64545', '#7c3aed',
  '#0e7490', '#db2777', '#4d7c0f', '#9a3412', '#475569'
]

const canvas = ref(null)
let grafico = null

function desenhar() {
  if (!canvas.value) return
  if (grafico) grafico.destroy()

  // Nomes de departamento e unidade sao longos e estouram o eixo, entao sao encurtados.
  const encurtar = (texto) => (texto.length > 26 ? `${texto.slice(0, 25)}...` : texto)

  const rotulos = Object.keys(props.dados || {}).map(encurtar)
  const valores = Object.values(props.dados || {})

  grafico = new Chart(canvas.value, {
    type: props.tipo,
    data: {
      labels: rotulos,
      datasets: [
        {
          label: 'TCCs',
          data: valores,
          backgroundColor: rotulos.map((_, indice) => PALETA[indice % PALETA.length]),
          borderWidth: 0,
          borderRadius: props.tipo === 'bar' ? 6 : 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: props.horizontal ? 'y' : 'x',
      plugins: {
        legend: { display: props.tipo !== 'bar', position: 'bottom' },
        tooltip: { intersect: false }
      },
      scales:
        props.tipo === 'bar'
          ? { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } }
          : {}
    }
  })
}

onMounted(desenhar)
watch(() => props.dados, desenhar, { deep: true })
onBeforeUnmount(() => grafico?.destroy())
</script>

<template>
  <section class="cartao">
    <h2>{{ props.titulo }}</h2>
    <div class="moldura-grafico">
      <canvas ref="canvas"></canvas>
    </div>
  </section>
</template>
