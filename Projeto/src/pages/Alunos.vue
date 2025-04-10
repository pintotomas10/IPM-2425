<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const alunos = ref([]);
const ucs = ref([]);
const search = ref('');
const router = useRouter();

onMounted(async () => {
  const [alunosRes, ucsRes] = await Promise.all([
    axios.get('http://localhost:3001/alunos'),
    axios.get('http://localhost:3001/ucs')
  ]);
  alunos.value = alunosRes.data;
  ucs.value = ucsRes.data;
});

const filteredAlunos = computed(() => {
  return alunos.value.filter((aluno) =>
    aluno.nome.toLowerCase().includes(search.value.toLowerCase()) ||
    aluno.id.toLowerCase().includes(search.value.toLowerCase())
  );
});

function verDetalhes(aluno) {
  router.push({ name: 'AlunosDetalhes', params: { id: aluno.id } });
}

// 🧠 Verifica se um aluno tem turnos em falta ou sobrepostos
function horarioCheck(aluno) {
  const inscricoes = aluno.inscricoes || [];

  // Verifica se há inscrição sem turno teórico ou prático
  const hasTurnoIncompleto = inscricoes.some(insc => !insc.teorico || !insc.pratico);

  // Coleta todos os turnos com horários
  const turnos = [];

  for (const insc of inscricoes) {
    const uc = ucs.value.find(u => u.id == insc.ucId);
    if (!uc || !uc.turnos) continue;

    const teorico = uc.turnos.find(t => t.nome === insc.teorico);
    const pratico = uc.turnos.find(t => t.nome === insc.pratico);

    if (teorico) turnos.push(teorico);
    if (pratico) turnos.push(pratico);
  }

  // Verifica sobreposições
  const hasSobreposicao = turnos.some((t1, i) => {
    return turnos.slice(i + 1).some(t2 =>
      t1.dia === t2.dia && !(t1.fim <= t2.inicio || t1.inicio >= t2.fim)
    );
  });

  return hasTurnoIncompleto || hasSobreposicao;
}
</script>


<template>
  <div class="box">
    <div class="search-bar-box">
      <div style="margin-left: 20px;">
        <button class="publicar-horario">Publicar Horários</button>
      </div>
      <div class="search-bar-wrapper">
        <input type="text" placeholder="🔍 Procurar" class="search-input" v-model="search"/>
      </div>
    </div>

    <div class="container">
      <div class="list">
        <div v-for="aluno in filteredAlunos" :key="aluno.id" class="card">
          <div class="nome">
            <div>{{ aluno.nome }}</div>
            <div style="font-size: 14px; color: gray;">{{ aluno.id }}</div>
            <div v-if="horarioCheck(aluno)" style="color: red; font-size: 13px;">
              ⚠️ Horário incompleto ou com sobreposições ⚠️
            </div>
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
