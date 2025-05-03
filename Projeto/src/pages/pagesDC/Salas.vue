<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const salas = ref([]);
const ucs = ref([]);
const searchTerm = ref('');
const filtroDia = ref('');
const filtroHora = ref('');

const diasDaSemana = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const horasDisponiveis = Array.from({ length: 13 }, (_, i) => {
  const hora = (8 + i).toString().padStart(2, '0');
  return `${hora}:00`;
});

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

const isSalaOcupada = (salaId, horaFiltro = null, diaFiltro = null) => {
  const diaAtual = diaFiltro || getDiaAtual();
  const horaAtual = horaFiltro || getHoraAtual();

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
      <div class="filters">
        <select v-model="filtroDia" class="filter-select">
          <option value="">Hoje</option>
          <option v-for="dia in diasDaSemana" :key="dia" :value="dia">
            {{ dia }}
          </option>
        </select>
      
        <select v-model="filtroHora" class="filter-select">
          <option value="">Agora</option>
          <option v-for="hora in horasDisponiveis" :key="hora" :value="hora">
            {{ hora }}
          </option>
        </select>
      </div>

      <div class="search-bar-wrapper">
        <input type="text" placeholder="🔍 Procurar" class="search-input" v-model="searchTerm"/>
      </div>
    </div>

    <div class="container">
      <div class="list">
        <div v-for="sala in filteredSalas" :key="sala.id" class="card">
          <div class="nome">{{ sala.id }}</div>
          <div class="info">
            <div v-if="isSalaOcupada(sala.id, filtroHora, filtroDia).ocupada">
              <div><strong>UC:</strong> {{ isSalaOcupada(sala.id, filtroHora, filtroDia).ucNome }}</div>
              <div><strong>Turno:</strong> {{ isSalaOcupada(sala.id, filtroHora, filtroDia).turno }}</div>
            </div>
          <div><strong>Capacidade:</strong> {{ sala.capacidade }}</div>
        </div>

          <button
            class="estado"
            :style="{ backgroundColor: isSalaOcupada(sala.id, filtroHora, filtroDia).ocupada ? 'GRAY' : '#0B074D' }"
          >
            {{ isSalaOcupada(sala.id, filtroHora, filtroDia).ocupada ? 'Ocupada' : 'Livre' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

  

<style scoped>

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

.filter-bar {
  display: flex;
  gap: 10px;
}

.filter-select {
  padding: 10px 14px;
  border-radius: 10px;
  border: none;
  background-color: #0c004c;
  color: white;
  font-size: 16px;
  font-weight: normal;
  height: 38px;
}

.filter-select:hover {
  background-color: #1a0f7c;
  cursor: pointer;
}

</style>
