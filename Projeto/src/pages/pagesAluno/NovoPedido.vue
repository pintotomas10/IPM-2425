<template>
  <div class="pedido-detalhes">
    <div class="pedido-box">
      <h2 class="titulo">Tipo: Troca de Turno</h2>
      
      <div class="campo">
        <label>UC:</label>
        <span class="valor">{{ ucSelecionada?.nome || '—' }}</span>
      </div>

      <div class="campo">
        <label>Turno Atual:</label>
        <span class="valor">{{ turnoAtualSelecionado }}</span>
      </div>

      <div class="campo">
        <label>Turno pretendido:</label>
        <select v-model="pedido.turnoNovo" class="select">
          <option disabled value="">Seleciona</option>
          <option v-for="t in turnosUc" :key="t.nome" :value="t.nome">
            {{ t.nome }}
          </option>
        </select>
      </div>

      <div class="campo vertical">
        <label>Descrição:</label>
        <textarea v-model="pedido.descricao" class="textarea" placeholder="Escreve aqui a justificação"></textarea>
      </div>

      <div class="botoes">
        <button class="cancelar" @click="cancelar">Cancelar</button>
        <button class="confirmar" @click="submeter">Submeter</button>
      </div>
    </div>
  </div>

    
  <div v-if="mostrarPopupSucesso" class="popup">
    <div class="popup-content">
      <p><strong>Pedido submetido com sucesso</strong></p>
      <button @click="fecharPopupSucesso" class="confirmar">Fechar</button>
    </div>
  </div>

  
  <div v-if="mostrarPopupConfirmacao" class="popup">
    <div class="popup-content">
      <p><strong>Confirmar ação</strong><br>O pedido será eliminado</p>
      <div class="botoes">
        <button @click="fecharPopup" class="cancelar">Cancelar</button>
        <button @click="confirmarCancelamento" class="confirmar">Confirmar</button>
      </div>
    </div>
  </div>

  <div v-if="mostrarPopupErro" class="popup">
  <div class="popup-content">
    <p><strong>{{ mensagemErro }}</strong></p>
    <button @click="mostrarPopupErro = false" class="confirmar">Fechar</button>
  </div>
</div>

</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useLoginStore } from '../../store/store.js'

const router = useRouter()
const loginStore = useLoginStore()

const pedido = ref({
  ucId: '',
  turnoNovo: '',
  descricao: '',
  estado: 'pendente',
  tipo: 'trocaTurno',
  tipoTurno: 'teorico'
})

const aluno = ref(null)
const ucSelecionada = ref(null)
const pedidos = ref([])
const mostrarPopupSucesso = ref(false)
const mostrarPopupConfirmacao = ref(false)
const mostrarPopupErro = ref(false)
const mensagemErro = ref('')

const turnoAtualSelecionado = computed(() => {
  const inscricao = aluno.value?.inscricoes?.find(i => i.ucId == pedido.value.ucId)
  return pedido.value.tipoTurno === 'teorico' ? inscricao?.teorico : inscricao?.pratico || '—'
})

const turnosUc = computed(() => {
  const tipo = pedido.value.tipoTurno === 'teorico' ? 'T' : 'TP'
  return ucSelecionada.value?.turnos?.filter(t => t.nome.startsWith(tipo)) || []
})

onMounted(async () => {
  const [resAluno, resUcs, resPedidos] = await Promise.all([
    axios.get(`http://localhost:3001/alunos/${loginStore.user_id}`),
    axios.get('http://localhost:3001/ucs'),
    axios.get('http://localhost:3001/pedidos')
  ])

  aluno.value = resAluno.data
  pedidos.value = resPedidos.data

  const inscricoes = aluno.value.inscricoes
  const primeiraInscricao = inscricoes[0]
  pedido.value.ucId = primeiraInscricao.ucId
  ucSelecionada.value = resUcs.data.find(uc => uc.id == pedido.value.ucId)
})

function cancelar() {
  mostrarPopupConfirmacao.value = true
}

function confirmarCancelamento() {
  router.push('/pedidosAluno')
}

function fecharPopup() {
  mostrarPopupConfirmacao.value = false
  mostrarPopupSucesso.value = false
}

function fecharPopupSucesso() {
  mostrarPopupConfirmacao.value = false
  mostrarPopupSucesso.value = false
  router.push('/pedidosAluno')
}

async function submeter() {
  if (!pedido.value.turnoNovo) {
    mensagemErro.value = 'Por favor, seleciona um turno pretendido antes de submeter.'
    mostrarPopupErro.value = true
    return
  }

  if (!pedido.value.descricao.trim()) {
    mensagemErro.value = 'Por favor, escreve uma justificação na descrição.'
    mostrarPopupErro.value = true
    return
  }

  const ultimoId = Math.max(...pedidos.value.map(p => Number(p.id) || 0), 0)

  const novoPedido = {
    id: String(ultimoId + 1),
    tipo: 'trocaTurno',
    alunoId: loginStore.user_id,
    ucId: Number(pedido.value.ucId),
    turnoNovo: pedido.value.turnoNovo,
    tipoTurno: pedido.value.tipoTurno,
    descricao: pedido.value.descricao,
    estado: 'pendente',
    turnoAtual: turnoAtualSelecionado.value
  }

  await axios.post('http://localhost:3001/pedidos', novoPedido)
  mostrarPopupSucesso.value = true
}

</script>

<style scoped>
.pedido-detalhes {
  display: flex;
  justify-content: center;
  background: #d9d9d9;
  padding: 40px 0;
  min-height: 550px;
}

.pedido-box {
  background: white;
  padding: 24px;
  border-radius: 12px;
  width: 800px;
  margin-top: 40px;
  box-shadow: 0px 0px 8px rgba(0, 0, 0, 0.1);
}

.titulo {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 24px;
}

.campo {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.campo.vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.valor, .select {
  background: #d9d9d9;
  padding: 6px 12px;
  border-radius: 8px;
  font-weight: bold;
  font-size: 14px;
  border: none;
  margin-left: 10px;
}

.select {
  font-weight: normal;
}

.textarea {
  width: 100%;
  height: 100px;
  border-radius: 8px;
  padding: 10px;
  font-size: 14px;
  border: 1px solid black;
  resize: none;
}

.botoes {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.botoes button {
  padding: 8px 20px;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
  font-weight: bold;
  border: 2px solid #0B074D
}

.cancelar {
  background-color: white;
  color: #0B074D;
}

.confirmar {
  background-color: #0B074D;
  color: white;
  border-radius: 20px;
  padding-left:15px;
  padding-right:15px;
  padding-top: 5px;
  padding-bottom: 5px;
  border: 1px solid black;
}

.confirmar:hover{
  cursor: pointer;
}

.popup {
  position: fixed;
  top: 0; left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.popup-content {
  background: #bcbcbc;
  padding: 24px 40px;
  border-radius: 10px;
  text-align: center;
}

.popup .botoes {
  margin-top: 16px;
  justify-content: center;
}

</style>
