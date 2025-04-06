<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const alunos = ref([]);
const searchTerm = ref('');
const router = useRouter();

onMounted(async () => {
  const response = await axios.get('http://localhost:3001/alunos');
  alunos.value = response.data;
});

const filteredAlunos = computed(() => {
  return alunos.value.filter((aluno) =>
    aluno.nome.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
    aluno.numero.toLowerCase().includes(searchTerm.value.toLowerCase())
  );
});

function verDetalhes(aluno) {
  router.push({ name: 'AlunosDetalhes', params: { id: aluno.numero } });

}
</script>

<template>
  <div class="list-box">
    <div class="search-bar-box">
      <div class="search-bar-wrapper">
        <input type="text" placeholder="🔍 Procurar" class="search-input" v-model="searchTerm"/>
      </div>
    </div>

    <div class="ucs-container">
      <div class="uc-list">
        <div v-for="aluno in filteredAlunos" :key="aluno.numero" class="uc-card">
          <div class="uc-nome">
            <div>{{ aluno.nome }}</div>
            <div style="font-size: 14px; color: #555;">{{ aluno.numero }}</div>
          </div>
          <button class="detalhes-btn" @click="verDetalhes(aluno)">Ver detalhes</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.list-box {
  display: flex;
  flex-direction: column;
  margin-top: 80px;
  align-items: center;
}

.ucs-container {
  width: 670px;
  background-color: #d9d9d9;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 680px;
  border-radius: 12px;
  overflow: hidden;
  padding: 20px;
}

.search-bar-box {
  width: 670px;
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  border-bottom: 1px solid black;
}

.search-bar-wrapper {
  width: 250px;
  margin-bottom: 10px;
  margin-right: 20px;
}

.search-input {
  width: 100%;
  height: 36px;
  border-radius: 12px;
  border: 1px solid black;
  padding-left: 20px;
  font-size: 16px;
}

.uc-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding-right: 4px;
}

.uc-card {
  width: 600px;
  background-color: white;
  border-radius: 12px;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #ccc;
}

.uc-nome {
  font-size: 18px;
  font-weight: 500;
  color: black;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detalhes-btn {
  background-color: #0B074D;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}

.detalhes-btn:hover {
  background-color: #1a0f7c;
}
</style>
