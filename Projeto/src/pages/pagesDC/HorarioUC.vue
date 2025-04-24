<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();
const uc = ref(null);

const dias = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const horas = [
  '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00',
  '16:00', '17:00', '18:00', '19:00', '20:00'
];

onMounted(async () => {
  const response = await axios.get(`http://localhost:3001/ucs/${route.params.id}?_embed=turnos`);
  uc.value = response.data;
});

function voltar() {
  router.push(`/uc/${route.params.id}`);
}

function calcTurnoStyle(turno) {
  const colIndex = dias.indexOf(turno.dia);
  const rowStart = horas.indexOf(turno.inicio);
  const rowEnd = horas.indexOf(turno.fim);

  const cellWidth = 200;   // largura célula
  const cellHeight = 45;   // altura célula
  const headerHeight = 40; // altura header
  const timeColWidth = 80; // largura horas

  return {
    position: 'absolute',
    top: `${headerHeight + rowStart * cellHeight}px`,
    left: `${timeColWidth + colIndex * cellWidth}px`,
    width: `${cellWidth}px`,
    height: `${(rowEnd - rowStart) * cellHeight}px`,
  };
}
</script>

<template>
  <div v-if="uc" class="timetable-container">
    <div class="header">
      <h1>{{ uc.nome }}</h1>
      <div>
        <button @click="voltar" class="voltar-button">Voltar</button>
      </div>
    </div>

    <div class="timetable-wrapper">
      <div class="grid">
        <div class="header-cell"></div>
        <div v-for="dia in dias" :key="dia" class="day-header">{{ dia }}</div>

        <template v-for="hora in horas" :key="hora">
          <div class="hour-label">{{ hora }}</div>
          <div v-for="dia in dias" :key="dia + hora" class="cell"></div>
        </template>
      </div>

      <div class="turno-overlay">
        <div
          v-for="turno in uc.turnos"
          :key="`${turno.nome}-${turno.inicio}-${turno.fim}`"
          class="turno"
          :style="calcTurnoStyle(turno)"
        >
          <strong>{{ uc.nome }} - {{ turno.nome }}</strong><br />
          {{ turno.sala }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.timetable-container {
  margin-top: 40px;
  background: #d9d9d9;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header {
    margin-top: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 35px;
    width: 1050px;
}

.voltar-button {
  background-color: #0b074d;
  color: white;
  padding: 10px 20px;
  border-radius: 10px;
  border: none;
}

.voltar-button:hover{
  cursor: pointer;
  background-color: #1a1a99;
}

.timetable-wrapper {
  position: relative;
  margin-top: 20px;
  width: max-content;
}

.grid {
  display: grid;
  grid-template-columns: 80px repeat(5, 200px);
  grid-template-rows: 40px repeat(13, 45px);
  background: #aaa;
}

.day-header,
.hour-label {
  background: white;
  border: 1px solid gray;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
}

.cell {
  background: white;
  border: 1px solid gray;
}

.turno-overlay {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.turno {
  background-color: #1a1a99;
  color: white;
  font-size: 13px;
  font-weight: bold;
  text-align: center;
  padding: 6px;
  border-radius: 6px;
  border: 1px solid #000;
  pointer-events: auto;
  box-sizing: border-box;
}
</style>
