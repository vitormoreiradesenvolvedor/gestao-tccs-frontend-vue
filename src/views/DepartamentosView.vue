<script setup>
import ListaEntidade from '@/components/ListaEntidade.vue'
import { departamentos, unidadesAcademicas } from '@/api/client'

let mapaUnidades = {}

async function carregar() {
  const [lista, listaUnidades] = await Promise.all([
    departamentos.listar(),
    unidadesAcademicas.listar()
  ])
  mapaUnidades = Object.fromEntries(
    listaUnidades.map((item) => [item.id, `${item.nome} (${item.sigla})`])
  )
  return lista.map((item) => ({
    ...item,
    unidade_nome: mapaUnidades[item.unidade_academica] || item.unidade_academica
  }))
}

const colunas = [
  { chave: 'id', rotulo: 'ID' },
  { chave: 'nome', rotulo: 'Nome' },
  { chave: 'sigla', rotulo: 'Sigla' },
  { chave: 'unidade_nome', rotulo: 'Unidade Acadêmica' }
]
</script>

<template>
  <ListaEntidade
    titulo="Departamentos"
    descricao="Busca local por nome, sigla ou unidade acadêmica."
    :colunas="colunas"
    :carregar="carregar"
    :campos-busca-local="['nome', 'sigla', 'unidade_nome']"
  />
</template>
