<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useLoginStore } from '../../store/store.js'
import axios from 'axios'

const ucs = ref([]);
const aluno = ref(null);

const searchTerm = ref('');
const router = useRouter();
const loginStore = useLoginStore();

const alunoId = loginStore.user_id;

onMounted(async () => {
  const response = await axios.get('http://localhost:3001/ucs');
  ucs.value = response.data;
  
  const alunos = await axios.get('http://localhost:3001/alunos');
  aluno.value = alunos.data.find(a => a.id === alunoId);
});

const filteredUcs = computed(() => {
  if (!aluno.value) return [];

  const ucIdsInscrito = aluno.value.inscricoes.map(inscricao => inscricao.ucId);

  return ucs.value.filter(uc => ucIdsInscrito.includes(Number(uc.id)) &&
    uc.nome.toLowerCase().includes(searchTerm.value.toLowerCase())
  );
});

function verDetalhes(id) {
  router.push({ name: 'UCDetalhesAluno', params: { id } });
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
