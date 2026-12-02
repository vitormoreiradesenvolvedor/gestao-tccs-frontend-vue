<script setup>
import ListaEntidade from '@/components/ListaEntidade.vue'
import { alunos, cursos } from '@/api/client'

// A API devolve o curso do aluno como id. Buscamos os cursos uma vez
// e montamos um mapa id -> nome para exibir texto legivel na tabela.
let mapaCursos = {}

async function carregar(termoBusca) {
  const [lista, listaCursos] = await Promise.all([
    alunos.listar({ search: termoBusca }),
    cursos.listar()
  ])
  mapaCursos = Object.fromEntries(listaCursos.map((curso) => [curso.id, curso.nome]))
  return lista
}

const colunas = [
  { chave: 'id', rotulo: 'ID' },
  { chave: 'nome', rotulo: 'Nome' },
  { chave: 'matricula', rotulo: 'Matrícula' },
  { chave: 'curso', rotulo: 'Curso', formatar: (linha) => mapaCursos[linha.curso] || linha.curso }
]
</script>

<template>
  <ListaEntidade
    titulo="Alunos"
    descricao="Busca por nome ou matrícula feita pelo filtro do backend."
    :colunas="colunas"
    :carregar="carregar"
    busca-no-servidor
  />
</template>
