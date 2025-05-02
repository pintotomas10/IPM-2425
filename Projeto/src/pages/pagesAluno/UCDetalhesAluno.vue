<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { calcularEAtualizarInscritos } from '../../utils/calculaInscritos';
import { useLoginStore } from '../../store/store';

const route = useRoute();
const router = useRouter();
const loginStore = useLoginStore();

const ucsId = route.params.id;
const ucData = ref(null);

const alunos = ref([]);
const aluno = ref(null)

const mostrarTurnosInscrito = ref(false);
const horariosPublicados = ref(false)

onMounted(async () => {
  const response = await axios.get(`http://localhost:3001/ucs/${ucsId}`);
  ucData.value = response.data;

  const alunosRes = await axios.get('http://localhost:3001/alunos');
  alunos.value = alunosRes.data;
    
  aluno.value = alunos.value.find(a => a.id === loginStore.user_id);

  const configRes = await axios.get('http://localhost:3001/config');
  horariosPublicados.value = configRes.data.horariosPublicados;
    
  await calcularEAtualizarInscritos(alunos.value, [ucData.value]);
});

const turnosFiltro = computed(() => {
  if (!ucData.value || !ucData.value.turnos) return [];
  
  if (!mostrarTurnosInscrito.value) {
    return ucData.value.turnos;
  } else {
    if (!aluno.value || !aluno.value.inscricoes) {
      return [];
    }
    
    const inscricao = aluno.value.inscricoes.find(insc => insc.ucId === Number(ucsId));
    
    if (!inscricao) {
      return [];
    }
    
    return ucData.value.turnos.filter(turno => {
      return turno.nome === inscricao.teorico || turno.nome === inscricao.pratico;
    });
  }
});

function alunoEstaInscrito(turnoNome) {
  if (!aluno.value || !aluno.value.inscricoes) return false;
  
  const inscricao = aluno.value.inscricoes.find(insc => insc.ucId === Number(ucsId));
  if (!inscricao) return false;
  
  const turno = ucData.value.turnos.find(t => t.nome === turnoNome);
  if (!turno) return false;
  
  return turno.nome === inscricao.teorico || turno.nome === inscricao.pratico;
}

function voltar() {
  router.push('/ucAluno');
}

function verHorario() {
  router.push({ name: 'HorarioUC', params: { id: ucsId } });
}

</script>

<template>
  <div class="box">
    <div v-if="ucData" class="detalhes-container">
      <div class="name-buttons">
        <h1>{{ ucData.nome }}</h1>
        <div class="top-buttons">
          <div v-if="horariosPublicados" class="filter-option">
            <label class="filter-checkbox">
              <input type="checkbox" v-model="mostrarTurnosInscrito"> Meus turnos
            </label>
          </div>
          <button class="btn" @click="voltar">Voltar</button>
        </div>
      </div>


      <div class="container">
        <div class="list">
          <div v-for="turno in turnosFiltro" :key="turno.nome" class="card">
            <div class="turno-info">
              <div class="turno-nome">{{ turno.nome }}
                <span v-if="alunoEstaInscrito(turno.nome) && horariosPublicados" class="inscrito-badge">Inscrito</span>
              </div>
              <div class="turno-detalhes">
                <p>Prof: {{ turno.professor }}</p>
                <p>Sala: {{ turno.sala }}</p>
              </div>
            </div>
            <div class="turno-extra">
              <p v-if="horariosPublicados">Inscritos: {{ turno.alunosInscritos || 0 }}</p>
              <p>Capacidade: {{ turno.capacidade }}</p>
            </div>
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
  gap: 20px;
  align-items: center;
}

.btn {
  background-color: #0B074D;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  height: 38px;
  font-size: 1rem;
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

.inscrito-badge {
  background-color: #0c004c;
  color: white;
  font-size: 1rem;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 10px;
}


.filter-checkbox:hover{
  cursor: pointer;
  background-color: #1a0f7c;
}

.filter-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: #0c004c;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  height: 38px;
}
</style>
