<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const alunos = ref([]);
const ucs = ref([]);
const search = ref('');
const router = useRouter();


const filtroAno = ref('');
const filtroSobreposicoesOuIncompleto = ref(false);

const showPublishConfirm = ref(false);

const alunosComProblemas = computed(() => {
  return alunos.value.filter(aluno => horarioCheck(aluno));
});

const anosDisponiveis = computed(() => {
  const anosSet = new Set(alunos.value.map(a => a.ano));
  return Array.from(anosSet).sort((a, b) => a - b);
});

onMounted(async () => {
  const [alunosRes, ucsRes] = await Promise.all([
    axios.get('http://localhost:3001/alunos'),
    axios.get('http://localhost:3001/ucs')
  ]);
  alunos.value = alunosRes.data;
  ucs.value = ucsRes.data;
});

const filteredAlunos = computed(() => {
  return alunos.value.filter((aluno) => {
    const matchSearch = 
    aluno.nome.toLowerCase().includes(search.value.toLowerCase()) ||
    aluno.id.toLowerCase().includes(search.value.toLowerCase());

    if(!matchSearch) return false;

    
    if (filtroAno.value && aluno.ano !== parseInt(filtroAno.value)) {
      return false;
    }

    if(filtroSobreposicoesOuIncompleto.value && !horarioCheck(aluno)){
      return false;
    }

    return true;
  });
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

async function confirmarPublicacao(){
  try{
    await axios.patch('http://localhost:3001/config', { horariosPublicados: true });
    showPublishConfirm.value = false;
    //alert('Horários publicados com sucesso.');
  } catch (err){
    alert('Erro ao publicar horários.');
  }
}

</script>


<template>
  <div class="box">
    <div class="search-bar-box">
      
      <button class="publicar-horario" @click="showPublishConfirm = true">Publicar Horários</button>

      <!-- Popup de confirmação de publicação -->
      <div v-if="showPublishConfirm" class="popup-overlay">
        <div class="popup">
          <p style="font-weight: bold;">Tem a certeza?</p>
          <p v-if="alunosComProblemas.length > 0">
            Existem {{ alunosComProblemas.length }} alunos com sobreposições ou turnos em falta.
          </p>
          <div class="popup-buttons">
            <button class="cancelar-popup" @click="showPublishConfirm = false">Cancelar</button>
            <button class="confirmar-popup" @click="confirmarPublicacao">Publicar</button>
          </div>
        </div>
      </div>

      <select v-model="filtroAno" class="filter-select">
        <option value="">Todos os anos</option>
        <option v-for="ano in anosDisponiveis" :key="ano" :value="ano">
          {{ ano }}º ano
        </option>
      </select>
        
      <label class="filter-checkbox">
        <input type="checkbox" v-model="filtroSobreposicoesOuIncompleto">
        Sobreposições
      </label>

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

.publicar-horario{
  background-color: #0B074D;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: normal;
  font-size: 16px;
  align-self: center; 
}

.publicar-horario:hover, .filter-select:hover, .filter-checkbox:hover{
  cursor: pointer;
  background-color: #1a0f7c;
}

/* Dropdown */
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

.filter-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: #0c004c;
  color: white;
  padding: 10px 14px;
  border-radius: 10px;
  cursor: pointer;
  height: 38px;
}

.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  pointer-events: auto;
}


.popup-buttons{
  display: flex;
  justify-content: center;
  gap: 15%;
}
.popup {
  position: fixed;
  background: #d9d9d9;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 0 10px #00000066;
  z-index: 1000;
  width: 18%;
}

.cancelar-popup{
  width: 80px;
  border: 1px solid black;
  border-radius: 16px;
  padding-left: 6px;
  padding-right: 6px;
  padding-top: 3px;
  padding-bottom: 3px;
}

.cancelar-popup:hover{
  cursor: pointer;
}

.confirmar-popup{
  font-size: 14px;
  font-weight: bold;
  padding-left: 6px;
  padding-right: 6px;
  padding-top: 3px;
  padding-bottom: 3px;
  color:white;
  width: 80px;
  border: 1px solid black;
  border-radius: 16px;
  background-color: #0B074D;
}

.confirmar-popup:hover{
  cursor: pointer;
}

</style>
