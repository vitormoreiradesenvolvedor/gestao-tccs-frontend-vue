<script setup>
import ListaEntidade from '@/components/ListaEntidade.vue'
import { cursos } from '@/api/client'

// O endpoint de cursos nao tem SearchFilter no backend, entao a busca e feita no navegador.
const carregar = () => cursos.listar()

const colunas = [
  { chave: 'id', rotulo: 'ID' },
  { chave: 'nome', rotulo: 'Nome' },
  { chave: 'sigla', rotulo: 'Sigla' },
  { chave: 'codigo', rotulo: 'Código' }
]
</script>

<template>
  <ListaEntidade
    titulo="Cursos"
    descricao="Busca local por nome, sigla ou código."
    :colunas="colunas"
    :carregar="carregar"
    :campos-busca-local="['nome', 'sigla', 'codigo']"
  />
</template>
