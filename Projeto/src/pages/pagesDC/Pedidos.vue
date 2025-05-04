<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const pedidos = ref([])
const alunos = ref([])
const ucs = ref([])
const search = ref('')
const router = useRouter()

onMounted(async () => {
  const [p, a, u] = await Promise.all([
    axios.get('http://localhost:3001/pedidos'),
    axios.get('http://localhost:3001/alunos'),
    axios.get('http://localhost:3001/ucs')
  ])
  pedidos.value = p.data
  alunos.value = a.data
  ucs.value = u.data
})

const getAlunoNome = (id) => alunos.value.find(a => a.id === id)?.nome || 'Desconhecido'

const getUcNome = (id) => ucs.value.find(u => u.id == id)?.nome || 'UC desconhecida'

const getTurnoAtual = (pedido) => {
  const aluno = alunos.value.find(a => a.id === pedido.alunoId)
  const inscricao = aluno?.inscricoes?.find(i => i.ucId == pedido.ucId)
  if (!inscricao) return 'Desconhecido'
  return pedido.tipoTurno === 'teorico' ? inscricao.teorico : inscricao.pratico
}

const getProfessorFromTurno = (pedido) => {
  const uc = ucs.value.find(u => u.id == pedido.ucId)
  if (!uc || !uc.turnos) return 'Desconhecido'

  if (pedido.tipo === 'trocaTurno') {
    const turnoNome = getTurnoAtual(pedido)
    const turno = uc.turnos.find(t => t.nome === turnoNome)
    return turno?.professor || 'Desconhecido'
  }

  if (pedido.tipo === 'trocaSala') {
    const turno = uc.turnos.find(t => t.nome === pedido.turno)
    return turno?.professor || 'Desconhecido'
  }

  return 'Desconhecido'
}

const filteredPedidos = computed(() =>
  pedidos.value.filter(p => {
    const ucNome = getUcNome(p.ucId).toLowerCase()
    const alunoNome = p.alunoId ? getAlunoNome(p.alunoId).toLowerCase() : ''
    const professorNome = getProfessorFromTurno(p).toLowerCase()
    return (
      ucNome.includes(search.value.toLowerCase()) ||
      alunoNome.includes(search.value.toLowerCase()) ||
      professorNome.includes(search.value.toLowerCase())
    )
  })
)

function verPedido(id) {
  router.push({ name: 'PedidosDetalhes', params: { id } })
}
</script>

<template>
  <div class="box">
    <div class="search-bar-box">
      <div class="search-bar-wrapper">
        <input type="text" placeholder="🔍 Procurar" class="search-input" v-model="search" />
      </div>
    </div>

    <div class="container">
      <div class="list">
        <div v-for="pedido in filteredPedidos" :key="pedido.id" class="card">
          <div class="pedido-info">
            <div class="pedido-tipo">
              {{ pedido.tipo === 'trocaTurno' ? 'Troca de Turno' : 'Troca de Sala' }}
            </div>

            <div class="pedido-desc">
              Pedido efetuado por:
              {{
                pedido.tipo === 'trocaTurno'
                  ? getAlunoNome(pedido.alunoId)
                  : getProfessorFromTurno(pedido)
              }}
            </div>

            <div class="pedido-extra">
              {{
                pedido.tipo === 'trocaTurno'
                  ? 'Turno a alterar: ' + getTurnoAtual(pedido)
                  : 'Sala a alterar: ' + pedido.salaAtual
              }}
            </div>
          </div>

          <div class="pedido-lado">
            <div class="pedido-uc">UC: {{ getUcNome(pedido.ucId) }}</div>

            <div v-if="pedido.estado === 'pendente'">
              <button class="btn-ver" @click="verPedido(pedido.id)">Ver</button>
            </div>
            <div v-else class="estado-tag">
              {{ pedido.estado === 'aceite' ? 'Aceite' : 'Recusado' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

.pedido-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pedido-tipo {
  font-weight: bold;
  font-size: 18px;
}

.pedido-desc,
.pedido-extra {
  font-size: 14px;
}

.pedido-lado {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.pedido-uc {
  font-weight: bold;
  font-size: 14px;
}

.btn-ver {
  background-color: #0B074D;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 6px 16px;
  font-size: 14px;
  cursor: pointer;
}

.estado-tag {
  font-weight: bold;
  color: white;
  background-color: #0B074D;
  padding: 6px 16px;
  border-radius: 12px;
  font-size: 14px;
  text-align: center;
}
</style>
