<template>
  <div class="pedido-detalhes">
    <div class="pedido-box">
      <h2 class="titulo">Tipo: Troca de Turno</h2>

      <div class="campo">
        <span>UC:</span>
        <select v-model.number="pedido.ucId" class="select">
          <option disabled value="">Seleciona</option>
          <option v-for="uc in ucsInscritas" :key="uc.id" :value="Number(uc.id)">
            {{ uc.nome }}
          </option>
        </select>
      </div>

      <div class="campo">
        <span>Turno Atual:</span>
        <select v-model="pedido.turnoAtual" class="select">
          <option disabled value="">Seleciona</option>
          <option v-for="t in turnosInscritosNaUc" :key="t.nome" :value="t.nome">{{ t.nome }} - {{ t.dia }}, {{ t.inicio }} - {{ t.fim }}</option>
        </select>
      </div>

      <div class="campo">
        <span>Turno Pretendido:</span>
        <select v-model="pedido.turnoNovo" class="select">
          <option disabled value="">Seleciona</option>
          <option v-for="t in turnosFiltrados" :key="t.nome" :value="t.nome">{{ t.nome }} - {{ t.dia }}, {{ t.inicio }} - {{ t.fim }}</option>
        </select>
      </div>

      <div class="campo vertical">
        <span>Descrição:</span>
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
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useLoginStore } from '../../store/store.js'

const router = useRouter()
const loginStore = useLoginStore()

const pedido = ref({
  ucId: '',
  turnoAtual: '',
  turnoNovo: '',
  descricao: '',
  estado: 'pendente',
  tipo: 'trocaTurno',
  tipoTurno: ''
})

const aluno = ref(null)
const ucs = ref([])
const pedidos = ref([])
const mostrarPopupSucesso = ref(false)
const mostrarPopupConfirmacao = ref(false)
const mostrarPopupErro = ref(false)
const mensagemErro = ref('')

onMounted(async () => {
  const [resAluno, resUcs, resPedidos] = await Promise.all([
    axios.get(`http://localhost:3001/alunos/${loginStore.user_id}`),
    axios.get('http://localhost:3001/ucs'),
    axios.get('http://localhost:3001/pedidos')
  ])

  aluno.value = resAluno.data
  ucs.value = resUcs.data
  pedidos.value = resPedidos.data
})

watch(() => pedido.value.ucId, () => {
  pedido.value.turnoAtual = ''
  pedido.value.turnoNovo = ''
})

const ucsInscritas = computed(() => {
  if (!aluno.value || !aluno.value.inscricoes) return []
  return aluno.value.inscricoes
    .map(ins => ucs.value.find(uc => Number(uc.id) === ins.ucId))
    .filter(Boolean)
})

const turnosDaUc = computed(() => {
  const uc = ucs.value.find(uc => Number(uc.id) === Number(pedido.value.ucId))
  return uc?.turnos || []
})

const turnosInscritosNaUc = computed(() => {
  const inscricao = aluno.value?.inscricoes?.find(i => i.ucId === pedido.value.ucId)
  if (!inscricao) return []

  return [inscricao.teorico, inscricao.pratico]
    .filter(Boolean)
    .map(nome => turnosDaUc.value.find(t => t.nome === nome))
    .filter(Boolean)
})

const turnosFiltrados = computed(() => {
  if (!pedido.value.turnoAtual) return []

  const tipoAtual = pedido.value.turnoAtual.startsWith('TP') ? 'TP' : 
                    pedido.value.turnoAtual.startsWith('T') ? 'T' : ''

  return turnosDaUc.value.filter(t => {
    const tipoTurno = t.nome.startsWith('TP') ? 'TP' :
                      t.nome.startsWith('T') ? 'T' : ''
    return tipoTurno === tipoAtual && t.nome !== pedido.value.turnoAtual
  })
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
  if (!pedido.value.ucId || !pedido.value.turnoAtual || !pedido.value.turnoNovo || !pedido.value.descricao.trim()) {
    mensagemErro.value = 'Por favor, preenche todos os campos obrigatórios.'
    mostrarPopupErro.value = true
    return
  }

  const tipoAtual = pedido.value.turnoAtual.startsWith('TP') ? 'TP' : 'T'
  const tipoNovo = pedido.value.turnoNovo.startsWith('TP') ? 'TP' : 'T'

  if (tipoAtual !== tipoNovo) {
    mensagemErro.value = 'Não é possível trocar entre turnos Teóricos (T) e Práticos (TP).'
    mostrarPopupErro.value = true
    return
  }

  pedido.value.tipoTurno = tipoAtual === 'T' ? 'teorico' : 'pratico'

  const ultimoId = Math.max(...pedidos.value.map(p => Number(p.id) || 0), 0)

  const novoPedido = {
    id: String(ultimoId + 1),
    tipo: 'trocaTurno',
    alunoId: loginStore.user_id,
    ucId: pedido.value.ucId,
    turnoAtual: pedido.value.turnoAtual,
    turnoNovo: pedido.value.turnoNovo,
    tipoTurno: pedido.value.tipoTurno,
    descricao: pedido.value.descricao,
    estado: 'pendente'
  }

  await axios.post('http://localhost:3001/pedidos', novoPedido)

  // Adicionar notificação ao JSON
  const resNotificacoes = await axios.get('http://localhost:3001/notificacoes')
  const notificacoes = resNotificacoes.data
  const novoIdNotificacao = Math.max(...notificacoes.map(n => Number(n.id) || 0), 0) + 1

  const novaNotificacao = {
    id: novoPedido.id,
    utilizadorId: loginStore.user_id,
    tipo: 'pedido',
    mensagem: `Pedido de troca de turno submetido para a UC ${ucs.value.find(uc => uc.id === pedido.value.ucId)?.nome || ''}`,
    data: new Date().toISOString(),
    lida: false
  }

  await axios.post('http://localhost:3001/notificacoes', novaNotificacao)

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
  padding-left: 15px;
  padding-right: 15px;
  padding-top: 5px;
  padding-bottom: 5px;
  border: 1px solid black;
}

.confirmar:hover {
  cursor: pointer;
}

.popup {
  position: fixed;
  top: 0;
  left: 0;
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
