<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const aluno = ref(null);
const ucs = ref([]);

const alunoId = route.params.id;

onMounted(async () => {
  try {
    const alunoRes = await axios.get(`http://localhost:3001/alunos?numero=${alunoId}`);
    aluno.value = alunoRes.data[0];

    const ucsRes = await axios.get(`http://localhost:3001/ucs`);
    ucs.value = ucsRes.data;
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
  }
});

function getUc(ucId) {
  return ucs.value.find((uc) => Number(uc.id) === Number(ucId));
}

function editarTurno(ucId, tipo) {
  router.push(`/alunos/${alunoId}/editar-turno/${ucId}/${tipo}`);
}


function getProfessor(ucId, turnoNome) {
  const uc = getUc(ucId);
  if (!uc || !uc.turnos) return '—';
  const turno = uc.turnos.find(t => t.nome === turnoNome);
  return turno?.professor || '—';
}


function voltar() {
  router.push('/alunos');
}
</script>

<template>
  <div v-if="aluno" class="pagina">
    <div class="painel">
      <div class="cabecalho">
        <div>
          <h2>{{ aluno.nome }} - {{ aluno.id.toUpperCase() }}</h2>
          <p>Data Nascimento: {{ aluno.dataNascimento }}</p>
          <p>Estatuto: {{ aluno.estatuto === 'sim' ? 'Sim' : 'Não' }}</p>
          <p>Ano: {{ aluno.ano }}º</p>
        </div>
        <button class="btn-voltar" @click="voltar">Voltar</button>
      </div>

        <div v-for="inscricao in aluno.inscricoes" :key="inscricao.ucId" class="uc-box">
          <div class="uc-esquerda">
            <h3>{{ getUc(inscricao.ucId)?.nome || 'UC Desconhecida' }}</h3>
          </div>

          <div>
            <div class="turno-linha">
              <span>{{ inscricao.teorico }} - {{ getProfessor(inscricao.ucId, inscricao.teorico) }}</span>
              <button class="btn-editar" @click="editarTurno(inscricao.ucId, 'teorico')">Editar</button>
            </div>

            <div class="turno-linha">
                <span v-if="inscricao.pratico">
                  {{ inscricao.pratico }} - {{ getProfessor(inscricao.ucId, inscricao.pratico) }}
                </span>
                <span v-else>Sem alocação em TP</span>
                <button class="btn-editar" @click="editarTurno(inscricao.ucId, 'pratico')">Editar</button>
            </div>
          </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
.pagina {
  background-color: #d9d9d9;
  min-height: 100vh;
  padding: 40px;
  display: flex;
  justify-content: center;
}

.painel {
  background: white;
  padding: 24px;
  margin-top: 20px;
  border-radius: 12px;
  width: 700px;
  box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.2);
}

.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.btn-voltar {
  background-color: #0B074D;
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  font-weight: bold;
}

.btn-voltar:hover{
  cursor: pointer;
  background-color: #1a0f7c;
}

.uc-box {
  display: flex;
  justify-content: space-between;
  background: #f5f5f5;
  padding: 16px;
  border-radius: 10px;
  margin-bottom: 16px;
}

.uc-box h3 {
  font-size: 18px;
  margin-bottom: 10px;
}

.turno-linha {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.btn-editar {
  margin-left: 50px;
  background-color: #0B074D;
  color: white;
  padding: 4px 12px;
  border-radius: 6px;
  border: none;
  font-weight: bold;
}

.btn-editar:hover {
  cursor: pointer;
  background-color: #1a0f7c;
}
</style>
