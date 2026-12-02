<script setup>
import ListaEntidade from '@/components/ListaEntidade.vue'
import { departamentos, professores } from '@/api/client'

let mapaDepartamentos = {}

async function carregar(termoBusca) {
  const [lista, listaDepartamentos] = await Promise.all([
    professores.listar({ search: termoBusca }),
    departamentos.listar()
  ])
  mapaDepartamentos = Object.fromEntries(
    listaDepartamentos.map((item) => [item.id, `${item.nome} (${item.sigla})`])
  )
  return lista
}

const colunas = [
  { chave: 'id', rotulo: 'ID' },
  { chave: 'nome', rotulo: 'Nome' },
  {
    chave: 'departamento',
    rotulo: 'Departamento',
    formatar: (linha) => mapaDepartamentos[linha.departamento] || linha.departamento
  }
]
</script>

<template>
  <ListaEntidade
    titulo="Professores"
    descricao="Busca por nome feita pelo filtro do backend."
    :colunas="colunas"
    :carregar="carregar"
    busca-no-servidor
  />
</template>
