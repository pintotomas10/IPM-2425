<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { calcularEAtualizarInscritos } from '../../utils/calculaInscritos';

const route = useRoute();
const router = useRouter();

const ucsId = route.params.id;
const ucData = ref(null);

const alunos = ref([]);

onMounted(async () => {
  const response = await axios.get(`http://localhost:3001/ucs/${ucsId}`);
  ucData.value = response.data;

  const alunosRes = await axios.get('http://localhost:3001/alunos');
  alunos.value = alunosRes.data;

  // Chama a função para calcular os inscritos
  await calcularEAtualizarInscritos(alunos.value, [ucData.value]);
});

function voltar() {
  router.push('/uc');
}

function verHorario() {
  router.push({ name: 'HorarioUC', params: { id: ucsId } });
}

function editarSala(turnoNome) {
  router.push({ name: 'EditarSala', params: { ucId: ucsId, turnoNome } });
}


</script>

<template>
  <div class="box">
    <div v-if="ucData" class="detalhes-container">
      <div class="name-buttons">
        <h1>{{ ucData.nome }}</h1>
        <div class="top-buttons">
          <button class="btn" @click="verHorario">Ver horário</button>
          <button class="btn" @click="voltar">Voltar</button>
        </div>
      </div>

      <div class="container">
        <div class="list">
          <div v-for="turno in ucData.turnos" :key="turno.id" class="card">
            <div class="turno-info">
              <div class="turno-nome">{{ turno.nome }}</div>
              <div class="turno-detalhes">
                <p>Prof: {{ turno.professor }}</p>
                <p>Sala: {{ turno.sala }}</p>
              </div>
            </div>
            <div class="turno-extra">
              <p>Inscritos: {{ turno.alunosInscritos || 0 }}</p>
              <p>Capacidade: {{ turno.capacidade }}</p>
            </div>
            <button class="btn" @click="editarSala(turno.nome)">Editar Sala</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detalhes-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 20px;
  padding: 20px;
  background: #d9d9d9;
  width: 100%;
}

.name-buttons {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid black;
}

.top-buttons {
  display: flex;
  gap: 10px;
}

.btn {
  background-color: #0B074D;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
}

.btn:hover {
  cursor: pointer;
  background-color: #1a0f7c;
}

.turno-nome {
  font-size: 18px;
  font-weight: 500;
  color: black;
}

.turno-detalhes {
  font-size: 14px;
  color: #333;
}

.turno-extra {
  text-align: right;
  font-size: 14px;
  color: #333;
}
</style>
