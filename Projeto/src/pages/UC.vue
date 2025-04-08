<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const ucs = ref([]);
const searchTerm = ref('');
const router = useRouter();

onMounted(async () => {
  const response = await axios.get('http://localhost:3001/ucs');
  ucs.value = response.data;
});

const filteredUcs = computed(() => {
  return ucs.value.filter((uc) =>
    uc.nome.toLowerCase().includes(searchTerm.value.toLowerCase())
  );
});

function verDetalhes(id) {
  router.push({ name: 'UCDetalhes', params: { id } });
}
</script>

<template>
  <div class="box">
    <div class="search-bar-box">
      <div class="search-bar-wrapper">
        <input type="text" placeholder="🔍 Procurar" class="search-input" v-model="searchTerm"/>
      </div>
    </div>
    
    <div class="container">
      <div class="list">
       <div v-for="uc in filteredUcs" :key="uc.id" class="card">
        <div class="nome">{{ uc.nome }}</div>
          <button class="detalhes-button" @click="verDetalhes(uc.id)">Ver detalhes</button>
        </div>
      </div>
    </div>
  </div>
</template>


<style scoped>

</style>
