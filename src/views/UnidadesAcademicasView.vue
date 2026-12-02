<script setup>
import ListaEntidade from '@/components/ListaEntidade.vue'
import { unidadesAcademicas } from '@/api/client'

const carregar = () => unidadesAcademicas.listar()

const colunas = [
  { chave: 'id', rotulo: 'ID' },
  { chave: 'nome', rotulo: 'Nome' },
  { chave: 'sigla', rotulo: 'Sigla' }
]
</script>

<template>
  <ListaEntidade
    titulo="Unidades Acadêmicas"
    descricao="Busca local por nome ou sigla."
    :colunas="colunas"
    :carregar="carregar"
    :campos-busca-local="['nome', 'sigla']"
  />
</template>
