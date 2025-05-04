<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const pedido = ref(null)
const ucNome = ref('')
const autorNome = ref('')
const estatuto = ref('')
const route = useRoute()
const router = useRouter()

const showConfirmPopup = ref(false)
const showRefusePopup = ref(false)
const erroValidacao = ref('')
const erroSala = ref('')
const inscricoesAluno = ref([])
const ucsStore = ref([])
const salas = ref([])
const salaSelecionada = ref(null)

const validarPedido = () => {
  erroValidacao.value = ''
  const uc = ucsStore.value.find(u => u.id == pedido.value.ucId)
  if (!uc) return

  const turno = uc.turnos.find(t => t.nome === pedido.value.turno)
  if (!turno) {
    erroValidacao.value = 'Turno pretendido não encontrado.'
    return
  }

  if (turno.alunosInscritos >= turno.capacidade) {
    erroValidacao.value = 'O turno pretendido está cheio.'
    return
  }

  const turnoDia = turno.dia
  const turnoInicio = turno.inicio
  const turnoFim = turno.fim

  const inscricoesOutras = inscricoesAluno.value.filter(i => i.ucId !== pedido.value.ucId)
  const colide = inscricoesOutras.some(inscricao => {
    const uc = ucsStore.value.find(u => u.id == inscricao.ucId)
    if (!uc) return false

    const turnos = [
      uc.turnos?.find(t => t.nome === inscricao.teorico),
      uc.turnos?.find(t => t.nome === inscricao.pratico)
    ].filter(Boolean)

    return turnos.some(t =>
      t.dia === turnoDia &&
      !(turnoFim <= t.inicio || turnoInicio >= t.fim)
    )
  })

  if (colide) {
    erroValidacao.value = 'O novo turno colide com outro turno onde o aluno está inscrito.'
  }
}

const marcarNotificacaoComoLida = async (idPedido) => {
  try {
    // Atualiza o pedido para marcar como lido
    await axios.patch(`http://localhost:3001/notificacoes/${idPedido}`, { lida: true });
    
    // Atualiza a lista de notificações localmente, modificando a notificação correspondente
    const notificacaoIndex = notificacoes.value.findIndex(n => n.id === idPedido);
    if (notificacaoIndex !== -1) {
      notificacoes.value[notificacaoIndex].lida = true;
    }

    // Força o Vue a reavaliar os computeds (como o estado das notificações pendentes)
    // Isso fará com que a bolinha desapareça automaticamente
    notificacoes.value = [...notificacoes.value];
    
  } catch (error) {
    console.error('Erro ao marcar a notificação como lida:', error);
  }
};

const validarSala = () => {
  erroSala.value = ''
  const uc = ucsStore.value.find(u => u.id == pedido.value.ucId)
  if (!uc || !salaSelecionada.value) return


  const turno = uc.turnos.find(t => t.nome === pedido.value.turno)
  if (!turno) return

  const capacidadeSala = salaSelecionada.value.capacidade
  const alunosInscritos = turno.alunosInscritos
  let limite = capacidadeSala

  if (turno.tipo !== 'T') {
    const tamanhoTurma = turno.tamanhoTurma || 9999
    limite = Math.min(tamanhoTurma, capacidadeSala)
  }

  if (alunosInscritos > limite) {
    erroSala.value = `A nova sala só comporta ${limite} alunos. Existem ${alunosInscritos} inscritos.`
  }

  const turnoAtual = uc.turnos.find(t => t.nome === pedido.value.turno)
  if (!turnoAtual) return

  const dia = turnoAtual.dia
  const inicio = turnoAtual.inicio
  const fim = turnoAtual.fim
  const novaSala = salaSelecionada.value.nome || salaSelecionada.value.id

  // Verifica todas as UCs e todos os turnos
  const conflito = ucsStore.value.some(uc =>
    uc.turnos?.some(t =>
      t.nome !== turnoAtual.nome && 
      t.sala === novaSala &&
      t.dia === dia &&
      !(fim <= t.inicio || inicio >= t.fim) 
    )
  )

  if (conflito) {
    erroSala.value = 'A nova sala já está ocupada por outro turno nesse horário.'
  }
}

onMounted(async () => {
  const { id } = route.params
  const [p, alunos, ucs] = await Promise.all([
    axios.get(`http://localhost:3001/pedidos/${id}`),
    axios.get(`http://localhost:3001/alunos`),
    axios.get(`http://localhost:3001/ucs`)
  ])
  pedido.value = p.data
  ucsStore.value = ucs.data

  const autorId = pedido.value.alunoId
  const aluno = alunos.data.find(a => a.id === autorId)
  autorNome.value = aluno?.nome || 'Desconhecido'
  estatuto.value = aluno?.estatuto === 'sim' ? 'Sim' : 'Não'
  inscricoesAluno.value = aluno?.inscricoes || []

  const inscricaoUc = inscricoesAluno.value.find(i => i.ucId == pedido.value.ucId)
  if (inscricaoUc) {
    pedido.value.turnoAtual =
      pedido.value.tipoTurno === 'teorico'
        ? inscricaoUc.teorico
        : inscricaoUc.pratico
  }

  ucNome.value = ucs.data.find(u => u.id == pedido.value.ucId)?.nome || ''
})

watch([pedido, ucsStore], ([p, u]) => {
  if (p && u.length) validarPedido()
})

const confirmarPedido = async () => {
  validarPedido()
  if (erroValidacao.value) return

  const uc = ucsStore.value.find(u => u.id == pedido.value.ucId)
  if (!uc) return

  const turnoNovo = uc.turnos.find(t => t.nome === pedido.value.turnoNovo)
  const turnoAtual = uc.turnos.find(t => t.nome === pedido.value.turno)

  if (!turnoNovo || !turnoAtual) {
    console.error('Turno novo ou atual não encontrado')
    return
  }

  turnoNovo.alunosInscritos += 1
  turnoAtual.alunosInscritos = Math.max(0, turnoAtual.alunosInscritos - 1)

  try {
    await axios.put(`http://localhost:3001/ucs/${uc.id}`, uc)
    await axios.patch(`http://localhost:3001/pedidos/${pedido.value.id}`, { estado: 'aceite' })
    await marcarNotificacaoComoLida(pedido.value.id) 
    router.push({ name: 'Pedidos' })

  } catch (error) {
    console.error('Erro ao confirmar pedido:', error)
  }
}

const confirmarTrocaSala = async () => {
  validarSala()
  if (erroSala.value) return

  const uc = ucsStore.value.find(u => u.id == pedido.value.ucId)
  const turno = uc.turnos.find(t => t.nome === pedido.value.turno)
  turno.sala = salaSelecionada.value.nome

  await axios.patch(`http://localhost:3001/pedidos/${pedido.value.id}`, { estado: 'aceite' })
  await marcarNotificacaoComoLida(pedido.value.id) 
  router.push({ name: 'Pedidos' })
}

const confirmarRecusa = async () => {
  await axios.patch(`http://localhost:3001/pedidos/${pedido.value.id}`, { estado: 'recusado' })
  await marcarNotificacaoComoLida(pedido.value.id)
  router.push({ name: 'Pedidos' })
}

onMounted(async () => {
  const { id } = route.params
  const [p, alunos, ucs, salasData] = await Promise.all([
    axios.get(`http://localhost:3001/pedidos/${id}`),
    axios.get(`http://localhost:3001/alunos`),
    axios.get(`http://localhost:3001/ucs`),
    axios.get(`http://localhost:3001/salas`)
  ])
  pedido.value = p.data
  ucsStore.value = ucs.data
  salas.value = salasData.data

  if (pedido.value.tipo === 'trocaSala') {
    autorNome.value = pedido.value.docenteNome || 'Desconhecido'
    estatuto.value = '—'
    salaSelecionada.value = salas.value.find(s => s.id === pedido.value.salaAtual) || null
  } else {
    const aluno = alunos.data.find(a => a.id === pedido.value.alunoId)
    autorNome.value = aluno?.nome || 'Desconhecido'
    estatuto.value = aluno?.estatuto === 'sim' ? 'Sim' : 'Não'
    inscricoesAluno.value = aluno?.inscricoes || []

    const inscricaoUc = inscricoesAluno.value.find(i => i.ucId == pedido.value.ucId)
    if (inscricaoUc) {
      pedido.value.turno =
        pedido.value.tipoTurno === 'teorico'
          ? inscricaoUc.teorico
          : inscricaoUc.pratico
    }
  }

  ucNome.value = ucs.data.find(u => u.id == pedido.value.ucId)?.nome || ''
})

watch([pedido, ucsStore], ([p, u]) => {
  if (p && u.length && p.tipo === 'trocaTurno') validarPedido()
})
</script>

<template>
  <div class="pedido-detalhes" v-if="pedido">
    <div class="pedido-box">
      <div class="cabecalho">
        <div><strong>Tipo:</strong> {{ pedido.tipo === 'trocaTurno' ? 'Troca de Turno' : 'Troca de Sala' }}</div>
        <div><strong>UC:</strong> {{ ucNome }}</div>
      </div>

      <div class="info">
        <div><strong>Pedido efetuado por:</strong> {{ autorNome }}</div>
        <div v-if="pedido.tipo === 'trocaTurno'"><strong>Estatuto:</strong> {{ estatuto }}</div>
        <div><strong>Estado:</strong> {{ pedido.estado }}</div>
      </div>

      <div>
        <strong>Descrição:</strong>
        <p class="descricao">{{ pedido.descricao }}</p>
      </div>

      <div class="campos">
        <div class="campos-turno">
          <strong>Turno a alterar:</strong> <span class="tag">{{ pedido.turno }}</span>
        </div>

        <div class="campos-turno" v-if="pedido.tipo === 'trocaSala'">
          <strong>Sala atual:</strong> <span class="tag">{{ pedido.salaAtual }}</span>
        </div>

        <div class="campos-turno" v-if="pedido.tipo === 'trocaTurno'">
          <strong>Turno pretendido:</strong> <span class="tag">{{ pedido.turnoNovo }}</span>
        </div>

        <div class="campos-turno" v-if="pedido.tipo === 'trocaSala'">
          <strong>Nova sala:</strong>
          <select class="novaSala" v-model="salaSelecionada" @change="validarSala">
            <option disabled value="">Selecione</option>
            <option v-for="s in salas" :key="s.id" :value="s">
              {{ s.id }} (capacidade: {{ s.capacidade }})
            </option>
          </select>
        </div>
      </div>

      <div v-if="erroValidacao" class="erro-msg">{{ erroValidacao }}</div>
      <div v-if="erroSala" class="erro-msg">{{ erroSala }}</div>

      <div class="botoes">
        <button @click="router.push({ name: 'Pedidos' })">Voltar</button>
        <div>
          <button style="margin-right: 15px; width: 105px;" @click="showRefusePopup = true">Recusar</button>
          <button style="width: 105px;" @click="pedido.tipo === 'trocaSala' ? confirmarTrocaSala() : showConfirmPopup = true">Confirmar</button>
        </div>
      </div>
    </div>

    <div v-if="showConfirmPopup" class="popup-overlay">
      <div class="popup-box">
        <h3>Confirmar ação</h3>
        <p>Troca do turno {{ pedido.turno }} para o turno {{ pedido.turno }}</p>
        <div class="popup-actions">
          <button class="cancelar" @click="showConfirmPopup = false">Cancelar</button>
          <button class="confirmar" @click="confirmarPedido">Confirmar</button>
        </div>
      </div>
    </div>

    <div v-if="showRefusePopup" class="popup-overlay">
      <div class="popup-box">
        <h3>Recusar Pedido</h3>
        <div class="popup-actions">
          <button class="cancelar" @click="showRefusePopup = false">Cancelar</button>
          <button class="confirmar" @click="confirmarRecusa">Confirmar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pedido-detalhes {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #d9d9d9;
  margin-top: 100px;
}

.pedido-box {
  background: white;
  padding: 24px;
  border-radius: 12px;
  width: 750px;
  box-shadow: 0px 0px 8px rgba(0, 0, 0, 0.1);
}

.cabecalho {
  display: flex;
  justify-content: space-between;
  font-size: 18px;
  margin-bottom: 30px;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 16px;
  margin-bottom: 6px;
}

.descricao {
  width: 100%;
  height: 90px;
  border-radius: 8px;
  margin: 10px 0 20px;
  padding: 10px;
  font-size: 14px;
  border: 1px solid black;
}

.campos {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 16px;
  margin-bottom: 20px;
}

.campos-turno {
  display: flex;
  
  width: 100%;
  align-items: center;
  margin-bottom: 15px;
}

.tag {
  background: #d9d9d9;
  padding: 4px 12px;
  border-radius: 8px;
  font-weight: bold;
  margin-left: 8px;
}

.botoes {
  display: flex;
  justify-content: space-between;
}

.botoes button {
  padding: 8px 20px;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
  background-color: #0B074D;
  color: white;
}

.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.popup-box {
  background-color: #d9d9d9;
  padding: 20px 30px;
  border-radius: 12px;
  text-align: center;
  width: 300px;
}

.popup-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.popup-actions button {
  padding: 6px 16px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  cursor: pointer;
  font-weight: bold;
}

.cancelar {
  background-color: white;
  border: 1px solid #0B074D;
  color: #0B074D;
}

.confirmar {
  background-color: #0B074D;
  color: white;
}

.erro-msg {
  background-color: #ffcccc;
  color: #900;
  border: 1px solid #900;
  padding: 8px;
  border-radius: 8px;
  margin-bottom: 16px;
  text-align: center;
}

.novaSala {
  margin-left: 5px;
  height: 26px;
  background-color: #d9d9d9;
  border:none;
  border-radius: 5px;
  font-weight: bold;
  font-size: 15px;
}
</style>