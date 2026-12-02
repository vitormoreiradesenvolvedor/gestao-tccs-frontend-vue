import { createRouter, createWebHistory } from 'vue-router'

import DashboardView from '@/views/DashboardView.vue'
import TccsView from '@/views/TccsView.vue'
import TccFormView from '@/views/TccFormView.vue'
import AlunosView from '@/views/AlunosView.vue'
import ProfessoresView from '@/views/ProfessoresView.vue'
import CursosView from '@/views/CursosView.vue'
import DepartamentosView from '@/views/DepartamentosView.vue'
import UnidadesAcademicasView from '@/views/UnidadesAcademicasView.vue'

// Uma rota por tela. O menu lateral em AppShell.vue le exatamente estes nomes.
const routes = [
  { path: '/', name: 'dashboard', component: DashboardView, meta: { titulo: 'Dashboard' } },
  { path: '/tccs', name: 'tccs', component: TccsView, meta: { titulo: 'TCCs' } },
  { path: '/tccs/novo', name: 'tcc-novo', component: TccFormView, meta: { titulo: 'Novo TCC' } },
  { path: '/tccs/:id/editar', name: 'tcc-editar', component: TccFormView, meta: { titulo: 'Editar TCC' } },
  { path: '/alunos', name: 'alunos', component: AlunosView, meta: { titulo: 'Alunos' } },
  { path: '/professores', name: 'professores', component: ProfessoresView, meta: { titulo: 'Professores' } },
  { path: '/cursos', name: 'cursos', component: CursosView, meta: { titulo: 'Cursos' } },
  { path: '/departamentos', name: 'departamentos', component: DepartamentosView, meta: { titulo: 'Departamentos' } },
  { path: '/unidades-academicas', name: 'unidades', component: UnidadesAcademicasView, meta: { titulo: 'Unidades Acadêmicas' } }
]

export default createRouter({
  history: createWebHistory(),
  routes
})
