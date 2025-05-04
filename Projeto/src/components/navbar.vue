<script setup>
import { useRoute, useRouter } from 'vue-router';
import { ref, computed, onMounted } from 'vue';

const route = useRoute();
const router = useRouter();
const isMenuOpen = ref(false);
const notificacoes = ref([]);

onMounted(async () => {
  const response = await fetch('/db.json');
  const data = await response.json();
  notificacoes.value = data.notificacoes;
});

const notificacoesPendentes = computed(() => {
  return notificacoes.value.some(n => !n.lida);
});

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value;
}

function gotoUC() {
  router.push('/uc');
  isMenuOpen.value = false;
}

function gotoNotificacao() {
  router.push('/notificacao');
  isMenuOpen.value = false;
}

function gotoAlunos() {
  router.push('/alunos');
  isMenuOpen.value = false;
}

function gotoSalas() {
  router.push('/salas');
  isMenuOpen.value = false;
}

function gotoPedidos() {
  router.push('/pedidos');
  isMenuOpen.value = false;
}

function gotoLogin() {
  router.push('/login');
  isMenuOpen.value = false;
}
</script>


<template>
  <body>
    <header class="header">
      <div class="left-section">
        <div class="logo-box" @click="gotoUC">
          <img class="logo" src="/icons/logo.svg">
        </div>
        <div class="notification-box" @click="gotoNotificacao">
          <img class="notification-logo" src="/icons/notification.svg">
          <div v-if="notificacoesPendentes" class="notification-badge"></div>
        </div>
      </div>
      <div class="right-section">
        <button @click="gotoUC" :class="{ active: route.path.startsWith('/uc') }">UC</button>
        <button @click="gotoAlunos" :class="{ active: route.path.startsWith('/alunos')}">Alunos</button>
        <button @click="gotoSalas" :class="{ active: route.path.startsWith('/salas') }">Salas</button>
        <button @click="gotoPedidos" :class="{ active: route.path.startsWith('/pedidos') }">Pedidos</button>   
        <div class="divisor">
          <hr />
          <div @click="gotoLogin" class="leave-box">
            <img class="leave-icon" src="/icons/leave.svg">
          </div>
        </div>
      </div>

      <div class="small-screen-section">
        <div @click="gotoLogin" class="leave-box small-screen-leave">
          <img class="leave-icon" src="/icons/leave.svg">
        </div>
        <div class="hamburger-menu-icon" @click="toggleMenu">
          <img class="menu-icon" src="/icons/menu.svg">
        </div>
      </div>
    </header>

    <div class="dropdown-menu" :class="{ 'is-open': isMenuOpen }">
      <button @click="gotoUC" :class="{ active: route.path.startsWith('/uc') }">UC</button>
      <button @click="gotoAlunos" :class="{ active: route.path.startsWith('/alunos')}">Alunos</button>
      <button @click="gotoSalas" :class="{ active: route.path.startsWith('/salas') }">Salas</button>
      <button @click="gotoPedidos" :class="{ active: route.path.startsWith('/pedidos') }">Pedidos</button>
      <button @click="gotoNotificacao" :class="{ active: route.path.startsWith('/notificacao') }">Notificações</button>
    </div>
  </body>
</template>

<style scoped>
.header {
  height: 55px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: white;
  border-bottom-width: 1px;
  border-bottom-style: solid;
  border-bottom-color: rgb(228, 228, 228);
}

.left-section {
  display: flex;
  align-items: center;
}

.logo-box {
  background-color: #d9d9d9;
  margin-left: 24px;
  margin-right: 10px;
  padding: 3px;
  border-radius: 10px;
}

.logo {
  height: 30px; /* Ajustado para evitar que o logo ocupe a página inteira */
  width: auto;
}

.notification-box {
  position: relative;
  background-color: #d9d9d9;
  padding: 5px;
  border-radius: 10px;
}

.notification-logo {
  height: 20px;
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  width: 10px;
  height: 10px;
  background-color: #1a0f7c;
  border-radius: 50%;
  border: 2px solid white;
}

.right-section {
  width: 550px;
  margin-right: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.leave-icon {
  height: 22px;
  background-color: #d9d9d9;
  padding-left: 3px;
  margin-top: 1px;
}

.leave-box {
  padding: 5px;
  background-color: #d9d9d9;
  height: 35px;
  border-radius: 10px;
}

.leave-box:hover {
  cursor: pointer;
}

hr {
  margin-top: 20px;
  margin-right: 10px;
  border: none;
  height: 35px;
  width: 2px;
  border-left: 1px solid black;
}

.divisor {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.right-section button {
  width: 90px;
  height: 30px;
  background-color: #d9d9d9;
  border-color: black;
  border-style: solid;
  border-radius: 10px;
  font-weight: bold;
  font-size: 20px;
}

.right-section button:hover {
  background-color: #9b9898;
  cursor: pointer;
}

.active {
  background-color: #0B074D !important;
  color: white;
  box-shadow: 3px 4px 8px rgba(0, 0, 0, 0.6);
}

.small-screen-section {
  display: none;
  align-items: center;
  margin-right: 20px;
}

.small-screen-leave {
  margin-right: 10px;
}

.hamburger-menu-icon {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.menu-icon {
  height: 35px;
  background-color: #d9d9d9;
  padding: 5px;
  border-radius: 10px;
}

.dropdown-menu {
  display: none;
  position: fixed;
  top: 55px;
  left: 0;
  right: 0;
  background-color: white;
  flex-direction: column;
  padding: 20px;
  border-bottom: 1px solid #e4e4e4;
  z-index: 99;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
  max-height: 0;
  overflow: hidden;
}

.dropdown-menu.is-open {
  max-height: 300px;
  display: flex;
}

.dropdown-menu button {
  width: 100%;
  height: 40px;
  margin-bottom: 10px;
  background-color: #d9d9d9;
  border-color: black;
  border-style: solid;
  border-radius: 10px;
  font-weight: bold;
  font-size: 20px;
}

.dropdown-menu button:hover {
  background-color: #9b9898;
  cursor: pointer;
}

@media screen and (max-width: 700px) {
  .right-section {
    display: none;
  }

  .small-screen-section {
    display: flex;
  }
}
</style>
