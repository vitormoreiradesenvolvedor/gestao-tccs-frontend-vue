<script setup>
// Raiz da aplicacao. Desenha a moldura fixa (menu lateral + area de conteudo)
// e deixa o vue-router trocar apenas a tela de dentro.
const menu = [
  { nome: 'dashboard', rotulo: 'Dashboard' },
  { nome: 'tccs', rotulo: 'TCCs' },
  { nome: 'alunos', rotulo: 'Alunos' },
  { nome: 'professores', rotulo: 'Professores' },
  { nome: 'cursos', rotulo: 'Cursos' },
  { nome: 'departamentos', rotulo: 'Departamentos' },
  { nome: 'unidades', rotulo: 'Unidades Acadêmicas' }
]
</script>

<template>
  <div class="aplicacao">
    <aside class="menu-lateral">
      <div class="marca">
        <strong>Gestão de TCCs</strong>
        <span>GAC116 · Programação Web</span>
      </div>
      <nav>
        <RouterLink
          v-for="item in menu"
          :key="item.nome"
          :to="{ name: item.nome }"
          class="item-menu"
          :data-testid="`menu-${item.nome}`"
        >
          {{ item.rotulo }}
        </RouterLink>
      </nav>
    </aside>

    <main class="conteudo">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.aplicacao {
  display: grid;
  grid-template-columns: 236px 1fr;
  min-height: 100vh;
}

.menu-lateral {
  background: #141c33;
  color: #e7eaf4;
  padding: 22px 16px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.marca { display: flex; flex-direction: column; gap: 3px; }
.marca strong { font-size: 1.05rem; }
.marca span { font-size: 0.76rem; color: #9aa5c4; }

nav { display: flex; flex-direction: column; gap: 3px; }

.item-menu {
  padding: 9px 12px;
  border-radius: 8px;
  color: #c4cce4;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 500;
}

.item-menu:hover { background: #1e2947; color: #fff; }

.item-menu.router-link-active {
  background: var(--cor-primaria);
  color: #fff;
}

.conteudo { padding: 26px 28px 40px; max-width: 1280px; }

@media (max-width: 860px) {
  .aplicacao { grid-template-columns: 1fr; }
  .menu-lateral { flex-direction: column; }
  nav { flex-direction: row; flex-wrap: wrap; }
  .conteudo { padding: 18px 16px 32px; }
}
</style>
