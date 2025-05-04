<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoginStore } from '../../store/store.js'
import axios from 'axios'

import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

import { nextTick } from 'vue'

import domtoimage from 'dom-to-image'

const route = useRoute()
const router = useRouter()
const loginStore = useLoginStore()

const aluno = ref(null)
const ucs = ref([])

const horariosPublicados = ref(false)

const dias = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const horas = [
  '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00',
  '16:00', '17:00', '18:00', '19:00', '20:00'
]

onMounted(async () => {

  if(!loginStore.user_id){
    router.push({ component: Login })
    return
  }

  const [alunoRes, ucsRes, configRes] = await Promise.all([
    axios.get(`http://localhost:3001/alunos?id=${loginStore.user_id}`),
    axios.get('http://localhost:3001/ucs'),
    axios.get('http://localhost:3001/config')
  ])
  
  aluno.value = alunoRes.data[0]
  ucs.value = ucsRes.data
  horariosPublicados.value = configRes.data.horariosPublicados

})


function getTurnosAluno() {
  if (!aluno.value || !ucs.value.length) return []

  const turnos = []

  aluno.value.inscricoes.forEach(insc => {
    const uc = ucs.value.find(u => u.id == insc.ucId)
    if (!uc || !uc.turnos) return

    const teorico = uc.turnos.find(t => t.nome === insc.teorico)
    const pratico = uc.turnos.find(t => t.nome === insc.pratico)

    if (teorico) {
      turnos.push({ ...teorico, ucNome: uc.nome, tipo: 'T' })
    }
    if (pratico) {
      turnos.push({ ...pratico, ucNome: uc.nome, tipo: 'TP' })
    }
  })

  // Detect overlaps
  for (let i = 0; i < turnos.length; i++) {
    for (let j = i + 1; j < turnos.length; j++) {
      if (isOverlap(turnos[i], turnos[j])) {
        turnos[i].overlap = true
        turnos[j].overlap = true
      }
    }
  }

  return turnos
}

function isOverlap(t1, t2) {
  if (t1.dia !== t2.dia) return false

  const toMinutes = time => {
    const [h, m] = time.split(':').map(Number)
    return h * 60 + (m || 0)
  }

  return (
    toMinutes(t1.inicio) < toMinutes(t2.fim) &&
    toMinutes(t2.inicio) < toMinutes(t1.fim)
  )
}

function calcTurnoStyle(turno) {
  const colIndex = dias.indexOf(turno.dia)
  const rowStart = horas.indexOf(turno.inicio)
  const rowEnd = horas.indexOf(turno.fim)

  const cellWidth = 200
  const cellHeight = 45
  const headerHeight = 40
  const timeColWidth = 110

  return {
    position: 'absolute',
    top: `${headerHeight + rowStart * cellHeight}px`,
    left: `${timeColWidth + colIndex * cellWidth}px`,
    width: `${cellWidth}px`,
    height: `${(rowEnd - rowStart) * cellHeight}px`,
  }
}


function exportarHorarioPDF() {
  const doc = new jsPDF('landscape', 'px', 'a4')

  const cellWidth = 100
  const cellHeight = 30
  const headerHeight = 40
  const timeColWidth = 40

  doc.setFontSize(11)
  dias.forEach((dia, i) => {
    doc.text(dia, timeColWidth + i * cellWidth + 5, 35)
  })

  horas.forEach((hora, i) => {
    doc.text(hora, 10, headerHeight + i * cellHeight + 18)
  })

  // linhas
  for (let i = 0; i <= horas.length; i++) {
    const y = headerHeight + i * cellHeight
    doc.line(timeColWidth, y, timeColWidth + dias.length * cellWidth, y)
  }

  // colunas
  for (let i = 0; i <= dias.length; i++) {
    const x = timeColWidth + i * cellWidth
    doc.line(x, headerHeight, x, headerHeight + horas.length * cellHeight)
  }

  const turnos = getTurnosAluno()
  turnos.forEach(turno => {
    const col = dias.indexOf(turno.dia)
    const rowStart = horas.indexOf(turno.inicio)
    const rowEnd = horas.indexOf(turno.fim)

    const x = timeColWidth + col * cellWidth
    const y = headerHeight + rowStart * cellHeight
    const w = cellWidth
    const h = (rowEnd - rowStart) * cellHeight

    //desenha blocos dos turnos
    doc.setFillColor(turno.overlap ? '#f44336' : '#1a1a99')
    doc.rect(x, y, w, h, 'F')

    doc.setDrawColor(0, 0, 0)
    doc.rect(x, y, w, h, 'S')

    // escreve nos blocos dos turnos
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(9)
    const text = `${turno.ucNome} (${turno.tipo})`
    doc.text(text, x + 4, y + 12)
  })

  doc.save('horario.pdf')
}


</script>


<template>
    <div v-if="!aluno">Loading...</div>
    <div v-else class="timetable-container">
        <div v-if="!horariosPublicados" class="msg">
            Os horários ainda não foram publicados.
            <br>
            Por favor volte mais tarde.
        </div>
        <div v-if="horariosPublicados">
            <div class="search-bar-box">
              <h1>Horário de {{ aluno.nome }}</h1>
              <button class="btn" @click="exportarHorarioPDF()" :disabled="!aluno || !horariosPublicados">Exportar Horário</button>
            </div>
        
            <div class="timetable-wrapper">
              <div class="timetable-content">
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
                    v-for="turno in getTurnosAluno()"
                    :key="`${turno.ucNome}-${turno.nome}`"
                    class="turno"
                    :class="{ overlap: turno.overlap }"
                    :style="calcTurnoStyle(turno)"
                    :title="turno.overlap ? 'Conflito de horário!' : ''"
                  >
                    <strong>{{ turno.ucNome }} - {{ turno.nome }}</strong><br />
                    {{ turno.sala }}
                  </div>
                </div>

              </div>
            </div>
        </div>
    </div>
  </template>
  

  <style scoped>
  .timetable-container {
    margin-top: 60px;
    background: #d9d9d9;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  
  .header {
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 35px;
    width: 100%;
    max-width: 1050px;
  }
  
  .btn {
    background-color: #0b074d;
    color: white;
    padding: 10px 20px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    font-size: 1rem;
  }
  
  .timetable-wrapper {
    position: relative;
    margin-top: 20px;
    width: max-content;
  }

  .timetable-content {
    position: relative;
  }

  
  .grid {
    display: grid;
    grid-template-columns: 110px repeat(5, 200px);
    grid-template-rows: 40px repeat(13, 45px);
    background: gray;
  }
  
  .day-header,
  .hour-label {
    background: white;
    border: 1px solid #888;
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
  
  .turno.overlap {
    background-color: red !important;
  }

  .msg{
    margin-top: 20px;
    color: #1d1d1d;
    font-weight: bold;
    font-size: 20px;
  }


  @media screen and (max-width: 1200px) {
    h1{
      font-size: 25px;
      text-align: center;
    }

    .btn{
      padding: 8px 16px;
      margin-bottom: 10px;
    }

    .header {
      width: 70%;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .search-bar-box{
      flex-direction: column;
    }

    .timetable-wrapper{
      transform: scale(0.7);
      transform-origin: top center;
      margin-left: auto;
      margin-right: auto;
    }
  }

  @media screen and (max-width: 800px) {
    h1{
      font-size: 25px;
      text-align: center;
    }

    .btn{
      padding: 8px 16px;
      margin-bottom: 10px;
    }

    .search-bar-box{
      flex-direction: column;
    }

    .timetable-wrapper{
      transform: scale(0.5);
      transform-origin: top center;
      margin-left: auto;
      margin-right: auto;
    }
  }

  </style>
  