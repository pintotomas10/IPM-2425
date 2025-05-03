<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const alunoId = route.params.id;
const ucId = route.params.ucId;
const tipoTurno = route.params.tipoTurno; // 'teorico' ou 'pratico'

const aluno = ref(null);
const ucs = ref([]);
const novoTurno = ref('');
const showSuccess = ref(false);
const showCancelConfirm = ref(false);

onMounted(async () => {
  const alunoRes = await axios.get(`http://localhost:3001/alunos?numero=${alunoId}`);
  aluno.value = alunoRes.data[0];

  const ucsRes = await axios.get(`http://localhost:3001/ucs`);
  ucs.value = ucsRes.data;
});

function getUc() {
  return ucs.value.find(uc => uc.id == ucId);
}

function getTurnoAtual() {
  return aluno.value?.inscricoes.find(i => i.ucId == ucId)?.[tipoTurno] || '';
}

async function confirmarTroca() {
  if(novoTurno.value === "") return;
  const inscricoes = aluno.value.inscricoes.map(inscricao => {
    if (inscricao.ucId == ucId) {
      return {
        ...inscricao,
        [tipoTurno]: novoTurno.value
      };
    }
    return inscricao;
  });

  await axios.put(`http://localhost:3001/alunos/${aluno.value.id}`, {
    ...aluno.value,
    inscricoes
  });

  showSuccess.value = true;
}

function cancelar() {
  showCancelConfirm.value = true;
}

function confirmarCancelamento() {
  router.push(`/alunos/${alunoId}`);
}

function getTurnosDisponiveis() {
  const uc = getUc();
  if (!uc || !uc.turnos) return [];
  const turnoAtual = getTurnoAtual();
  return uc.turnos.filter(turno => {
    if (tipoTurno === 'teorico') {
      return turno.nome.startsWith('T') && !turno.nome.startsWith('TP') && turno.nome !== turnoAtual;
    } else {
      return turno.nome.startsWith('TP') && turno.nome !== turnoAtual;
    }
  });
}

</script>

<template>
<div class="escanor">
<div v-if="aluno" class="pagina">
  <!-- Título da UC fora da caixa -->
  <h2 class="titulo-uc">{{ getUc()?.nome }}</h2>
  <p class="professor">Prof: {{ getUc()?.turnos?.find(t => t.nome === getTurnoAtual())?.professor || '—' }}</p>

  <div class="painel">
    <!-- Info à esquerda -->
    <div class="col-esquerda">
      <p><strong>{{ aluno.nome }}</strong></p>
      <p>{{ aluno.id.toUpperCase() }}</p>
      <p>Data Nascimento: {{ aluno.dataNascimento }}</p>
      <p>Estatuto: {{ aluno.estatuto === 'sim' ? 'Sim' : 'Não' }}</p>
      <p>Ano : {{ aluno.ano }}º</p>
    </div>

    <!-- Formulário à direita -->
    <div class="col-direita">
      <div class="campo">
        <label>Turno Atual:</label>
        <input disabled :value="getTurnoAtual()" />
      </div>
      <div class="campo">
        <label>Novo Turno:</label>
        <select v-model="novoTurno">
          <option disabled value="">Selecione</option>
          <option
            v-for="turno in getTurnosDisponiveis()"
            :key="turno.nome"
            :value="turno.nome"
          >
            {{ turno.nome }} - {{ turno.dia }}, {{ turno.inicio }} - {{ turno.fim }}
          </option>
        </select>
      </div>

      <div class="botoes">
        <button class="btn cancelar" @click="cancelar">Cancelar</button>
        <button class="btn confirmar" @click="confirmarTroca" :disabled="novoTurno === ''">Confirmar</button>
      </div>
    </div>
  </div>

  <!-- POPUPS -->
  <div v-if="showSuccess" class="popup-overlay">
    <div class="popup">
      <p style="font-weight: bold;">Turno editado com sucesso</p>
      <div>
        <button class="fechar-button" style ="display: flex; margin:auto" @click="router.push(`/alunos/${alunoId}`)">Fechar</button>
      </div>
    </div>
  </div>
  
  <div v-if="showCancelConfirm" class="popup-overlay">
    <div class="popup">
      <div>
        <p style="font-size: 18px;font-weight: bold; width: 77%; margin: auto">Confirmar ação</p>
        <p class="text">A alteração será perdida</p>
      </div>
      <div class="popup-buttons">
        <button class="cancelar-popup" @click="showCancelConfirm = false">Cancelar</button>
        <button class="confirmar-popup" @click="confirmarCancelamento">Confirmar</button>
      </div>
    </div>
  </div>
</div>
</div>
</template>

<style scoped>

.escanor {
  display: flex;
  align-items: center;
  justify-content: center;
}

.pagina {
  margin-top: 90px;
  background-color: #d9d9d9;
  min-height: 600px;
  width: 800px;
}

.titulo-uc {
  font-size: 24px;
  font-weight: bold;
  text-align: left;
  margin-left: 80px;
  margin-bottom: 0;
}

.professor {
  text-align: left;
  margin-left: 80px;
  margin-bottom: 20px;
  color: #d9d9d9;
}

.painel {
  background: white;
  border: 1px solid #d9d9d9;
  border-radius: 10px;
  display: flex;
  justify-content: space-between;
  padding: 24px;
  width: 700px;
  margin: 0 auto;
}

.col-esquerda, .col-direita {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  text-align: left;
  width: 50%;
  padding-right: 20px;
}

.campo {
  margin-bottom: 16px;
}

.campo label {
  display: block;
  margin-bottom: 6px;
  font-weight: bold;
}

.campo input,
.campo select {
  background: #d9d9d9;
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  width: 100%;
  font-size: 14px;
}

.botoes {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn {
  font-weight: bold;
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}

.btn.cancelar {
  background-color: #d9d9d9;
  color: black;
}

.btn.confirmar {
  background-color: #0B074D;
  color: white;
}

.btn.confirmar:disabled {
  background-color: #0B074D;
  opacity: 0.8;
  color: white;
  cursor: not-allowed;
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
  justify-content: space-between;
}
.popup {
  position: fixed;
  top: 40%;
  right:44%;
  background: #d9d9d9;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 0 10px #00000066;
  z-index: 1000;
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

.fechar-button {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  font-weight: bold;
  padding: 6px 12px;
  color: white;
  width: 80px;
  height: 32px;
  border: 1px solid black;
  border-radius: 12px;
  background-color: #0B074D;
}

.fechar-button:hover{
  cursor:pointer;
}

</style>
