<script setup>
import { rotuloStatus } from '@/api/dominio'

const props = defineProps({
  status: { type: [String, Number], required: true }
})
</script>

<template>
  <span class="etiqueta" :class="`status-${props.status}`">{{ rotuloStatus(props.status) }}</span>
</template>
