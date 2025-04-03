<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const ucsId = route.params.id;
const ucData = ref(null);

onMounted(async () => {
  const response = await axios.get(`http://localhost:3001/ucs/${ucsId}?_embed=turnos`);
  ucData.value = response.data;
});

function voltar() {
  router.push('/uc');
}

function verHorario() {
  router.push({ name: 'Horario', params: { id: ucsId } });
}

</script>

<template>
  <div v-if="ucData" class="detalhes-container">
    <div class="name-buttons">
      <h2>{{ ucData.nome }}</h2>
      <div class="top-buttons">
        <button class="btn" @click="verHorario">Ver horário</button>
        <button class="btn" @click="voltar">Voltar</button>
      </div>
    </div>

    <hr />

    <div class="turnos-container">
      <div class="turno-list">
        <div v-for="turno in ucData.turnos" :key="turno.id" class="turno-card">
          <div class="turno-info">
            <div class="turno-nome">{{ turno.nome }}</div>
            <div class="turno-detalhes">
              <p>Prof: {{ turno.professor }}</p>
              <p>Sala: {{ turno.sala }}</p>
            </div>
          </div>
          <div class="turno-extra">
            <p>Inscritos: {{ turno.inscritos }}</p>
            <p>Capacidade: {{ turno.capacidade }}</p>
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
  margin-top: 80px;
  padding: 20px;
  background: #d9d9d9;
}

.name-buttons {
  width: 670px;
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  cursor: pointer;
}

hr {
  border: none;
  border-top: 1px solid black;
  margin: 20px 0;
  width: 670px;
}

.turnos-container {
  width: 670px;
  height: 600px;
  background-color: #d9d9d9;
  border-radius: 12px;
  overflow: hidden;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.turno-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding-right: 4px;
}

.turno-card {
  width: 600px;
  background-color: white;
  border-radius: 12px;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #ccc;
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
