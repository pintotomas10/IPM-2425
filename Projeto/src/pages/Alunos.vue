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
    aluno.id.toLowerCase().includes(searchTerm.value.toLowerCase())
  );
});

function verDetalhes(aluno) {
  router.push({ name: 'AlunosDetalhes', params: { id: aluno.id } });

}
</script>

<template>
  <div class="box">
    <div class="search-bar-box">
      <div style="margin-left: 20px;">
        <button class="publicar-horario">Publicar Horario</button>
      </div>
      <div class="search-bar-wrapper">
        <input type="text" placeholder="🔍 Procurar" class="search-input" v-model="searchTerm"/>
      </div>
    </div>

    <div class="container">
      <div class="list">
        <div v-for="aluno in filteredAlunos" :key="aluno.id" class="card">
          <div class="nome">
            <div>{{ aluno.nome }}</div>
            <div style="font-size: 14px; color: gray;">{{ aluno.id }}</div>
          </div>
          <button class="detalhes-button" @click="verDetalhes(aluno)">Ver detalhes</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

.search-bar-box {
  width: 670px;
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  border-bottom: 1px solid black;
}


.publicar-horario{
  background-color: #0B074D;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: normal;
  font-size: 16px;
}

.publicar-horario:hover{
  cursor: pointer;
  background-color: #1a0f7c;
}
</style>
