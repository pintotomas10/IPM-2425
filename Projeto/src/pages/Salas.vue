<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const salas = ref([]);
const ucs = ref([]);
const searchTerm = ref('');

onMounted(async () => {
  const salasRes = await axios.get('http://localhost:3001/salas');
  const ucsRes = await axios.get('http://localhost:3001/ucs');
  salas.value = salasRes.data;
  ucs.value = ucsRes.data;
});

const getDiaAtual = () => {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' });
};

const getHoraAtual = () => {
  const agora = new Date();
  return agora.toTimeString().slice(0, 5);
};

const isSalaOcupada = (salaId) => {
  const diaAtual = getDiaAtual();
  const horaAtual = getHoraAtual();

  for (const uc of ucs.value) {
    if (!uc.turnos) continue;
    for (const turno of uc.turnos) {
      if (
        turno.sala === salaId &&
        turno.dia === diaAtual &&
        turno.inicio <= horaAtual &&
        turno.fim > horaAtual
      ) {
        return {
          ocupada: true,
          turno: turno.nome,
          ucNome: uc.nome,
        };
      }
    }
  }
  return { ocupada: false };
};

const filteredSalas = computed(() => {
  return salas.value.filter((sala) =>
    sala.id.toLowerCase().includes(searchTerm.value.toLowerCase())
  );
});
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
        <div v-for="sala in filteredSalas" :key="sala.id" class="card">
          <div class="nome">{{ sala.id }}</div>
          <div class="info">
          <div v-if="isSalaOcupada(sala.id).ocupada">
            <div><strong>UC:</strong> {{ isSalaOcupada(sala.id).ucNome }}</div>
            <div><strong>Turno:</strong> {{ isSalaOcupada(sala.id).turno }}</div>
          </div>
          <div v-else>
            <div><strong>UC:</strong></div>
            <div><strong>Turno:</strong></div>
          </div>
          <div><strong>Capacidade:</strong> {{ sala.capacidade }}</div>
        </div>

          <button
            class="estado"
            :style="{ backgroundColor: isSalaOcupada(sala.id).ocupada ? 'GRAY' : '#0B074D' }"
          >
            {{ isSalaOcupada(sala.id).ocupada ? 'Ocupada' : 'Livre' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

  

<style scoped>
.container {
  width: 750px;
}

.search-bar-box {
  width: 670px;
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  border-bottom: 1px solid black;
}

.card {
  width: 700px;
}

.estado {
  width: 105px;
  background-color: #0B074D;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: normal;
  font-size: 16px;
}

.info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  min-width: 300px;
}

.nome {
  font-weight: bold;
  font-size: 20px;
}
</style>
