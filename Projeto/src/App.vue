<script setup>
import { useRoute } from 'vue-router';
import { computed } from 'vue';
import Navbar from './components/navbar.vue';

const route = useRoute();

const showNavbar = computed(() => route.name !== 'Login');
</script>

<template>
    <div id="app">
      <Navbar v-if="showNavbar" />
      <router-view />
    </div>
  </template>

