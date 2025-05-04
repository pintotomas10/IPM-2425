<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const ucId = route.params.ucId;
const turnoNome = route.params.turnoNome;

const salas = ref([]);
const ucs = ref([]);
const novaSala = ref('');
const showSuccess = ref(false);
const showCancelConfirm = ref(false);

onMounted(async () => {
  const salasRes = await axios.get('http://localhost:3001/salas');
  const ucsRes = await axios.get('http://localhost:3001/ucs');
  salas.value = salasRes.data;
  ucs.value = ucsRes.data;
});

const getUc = () => {
  return ucs.value.find(uc => uc.id === ucId);
};

const getTurnoAtual = () => {
  return getUc()?.turnos.find(t => t.nome === turnoNome);
};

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
  const turnoAtual = getTurnoAtual();

  for (const uc of ucs.value) {
    if (!uc.turnos) continue;
    for (const turno of uc.turnos) {
      const mesmaSala = turno.sala === salaId;
      const mesmoHorario =
        turno.dia === diaAtual &&
        turno.inicio <= horaAtual &&
        turno.fim > horaAtual;

      const naoMesmoTurnoAtual = !(turno.nome === turnoAtual?.nome);

      if (mesmaSala && mesmoHorario && naoMesmoTurnoAtual) {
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

const salasLivres = computed(() => {
  const turno = getTurnoAtual();
  if (!turno) return [];

  return salas.value.filter((sala) => {
    const ocupada = isSalaOcupada(sala.id).ocupada;

    //TP - verifica a capacidade da sala
    const isTP = turno.nome.startsWith('TP');
    const capacidadeOkTP = !isTP || sala.capacidade >= turno.capacidade;

    //T - verifica se a capacidade da sala é suficiente para o número de inscritos
    const capacidadeOkNaoTP = turno.nome.startsWith('TP') || sala.capacidade >= turno.alunosInscritos;

    return !ocupada && capacidadeOkTP && capacidadeOkNaoTP && sala.id !== turno.sala;
  });
});


const confirmarTrocaSala = async () => {
  const uc = getUc();
  if (!uc) return;

  const turnoAtual = getTurnoAtual();
  const salaSelecionada = salas.value.find(s => s.id === novaSala.value);

  if(novaSala.value === "") return;

  // Validação extra para turnos TP
  if (turnoAtual.nome.startsWith('TP')) {
    if (salaSelecionada.capacidade < turnoAtual.capacidade) {
      alert(`A sala selecionada tem capacidade inferior à do turno TP (${turnoAtual.capacidade}).`);
      return;
    }
  }

  const turnosAtualizados = uc.turnos.map(turno => {
    if (turno.nome === turnoNome) {
      const manterCapacidade = turno.nome.startsWith("TP");
      return {
        ...turno,
        sala: novaSala.value,
        capacidade: manterCapacidade ? turno.capacidade : salaSelecionada?.capacidade || 0
      };
    }
    return turno;
  });

  await axios.put(`http://localhost:3001/ucs/${uc.id}`, {
    ...uc,
    turnos: turnosAtualizados
  });

  showSuccess.value = true;
};



const fecharPopup = () => {
  showSuccess.value = false; // Oculta o popup
  router.push({ name: 'UCDetalhes', params: { id: ucId } });
};

const cancelar = () => {
  showCancelConfirm.value = true;
};

const confirmarCancelamento = () => {
  showCancelConfirm.value = false; // Fecha o popup
  router.push({ name: 'UCDetalhes', params: { id: ucId } });
};

</script>

<template>
  <div class="escanor">
    <div v-if="getUc()" class="pagina">
      <h2 class="titulo-uc">{{ getUc().nome }}</h2>
      <p class="professor">Turno: {{ turnoNome }}</p>

      <div class="painel">
        <div class="col-esquerda">
          <p><strong>Turno Atual:</strong> {{ turnoNome }}</p>
          <p><strong>Sala Atual:</strong> {{ getTurnoAtual()?.sala || '—' }}</p>
          <p><strong>Dia:</strong> {{ getTurnoAtual()?.dia }}</p>
          <p><strong>Hora:</strong> {{ getTurnoAtual()?.inicio }} - {{ getTurnoAtual()?.fim }}</p>
          <p><strong>Capacidade:</strong> {{ getTurnoAtual()?.capacidade }}</p>
          <p><strong>Inscritos:</strong> {{ getTurnoAtual()?.alunosInscritos || 0 }}</p>
        </div>

        <div class="col-direita">
          <div class="campo">
            <label>Nova Sala:</label>
            <select v-model="novaSala">
              <option disabled value="">Selecione</option>
              <option v-for="sala in salasLivres" :key="sala.id" :value="sala.id">
                {{ sala.id }} — Cap: {{ sala.capacidade }}
              </option>
            </select>

          </div>

          <div class="botoes">
            <button class="btn cancelar" @click="cancelar">Cancelar</button>
            <button class="btn confirmar" @click="confirmarTrocaSala" :disabled="novaSala==''">Confirmar</button>
          </div>
        </div>
      </div>

      <!-- Popups -->
      <div v-if="showSuccess" class="popup-overlay">
        <div class="popup">
          <p style="font-weight: bold;">Sala alterada com sucesso</p>
          <button class="fechar-button" @click="fecharPopup">Fechar</button>
        </div>
      </div>


      <div v-if="showCancelConfirm" class="popup-overlay">
        <div class="popup">
          <p style="font-weight: bold;">Confirmar cancelamento</p>
          <p>A alteração será perdida.</p>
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
/* O mesmo estilo do editarTurno.vue */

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
  opacity: 0.8;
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

.popup {
  position: fixed;
  top: 40%;
  right: 44%;
  background: #d9d9d9;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 0 10px #00000066;
  z-index: 1000;
}

.popup-buttons {
  display: flex;
  justify-content: space-between;
}

.cancelar-popup, .confirmar-popup, .fechar-button {
  width: 80px;
  padding: 6px 12px;
  border-radius: 12px;
  font-weight: bold;
  border: 1px solid black;
}

.cancelar-popup {
  background: white;
}

.confirmar-popup, .fechar-button {
  background: #0B074D;
  color: white;
}
</style>
