<script setup>
import { useRoute } from 'vue-router';
import { computed } from 'vue';
import Navbar from './components/navbar.vue';
import NavbarAluno from './components/navbarAluno.vue';
import { useLoginStore } from './store/store.js';

const route = useRoute();
const loginStore = useLoginStore();

const showNavbar = computed(() => route.name !== 'Login');
const isAluno = computed(() => loginStore.user_funcao === 'aluno');
</script>

<template>
    <div id="app">
      <NavbarAluno v-if="showNavbar && isAluno" />
      <Navbar v-else-if="showNavbar" />
      <router-view />
    </div>
  </template>

