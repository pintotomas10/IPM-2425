<script setup>
    import { ref, computed, onMounted } from 'vue'
    import { useRouter } from 'vue-router'
    import { useLoginStore } from '../../store/store.js'
    import axios from 'axios'

    const pedidos = ref([])
    const alunos = ref([])
    const ucs = ref([])
    const router = useRouter()
    const loginStore = useLoginStore()

    onMounted(async () => {
    const [resPedidos, resAlunos, resUcs] = await Promise.all([
        axios.get('http://localhost:3001/pedidos'),
        axios.get('http://localhost:3001/alunos'),
        axios.get('http://localhost:3001/ucs')
    ])
    pedidos.value = resPedidos.data
    alunos.value = resAlunos.data
    ucs.value = resUcs.data
    })

    const pedidosAluno = computed(() => pedidos.value.filter(p => p.alunoId === loginStore.user_id))

    const getAlunoNome = (id) => alunos.value.find(a => a.id === id)?.nome || 'Desconhecido'
    const getUcNome = (id) => ucs.value.find(u => u.id == id)?.nome || 'UC desconhecida'

    function gotoNovoPedido() {
        router.push('pedidosAluno/novoPedido')
    }

    const getTurnoAtual = (pedido) => {
    const aluno = alunos.value.find(a => a.id === pedido.alunoId)
    const inscricao = aluno?.inscricoes?.find(i => i.ucId == pedido.ucId)
    if (!inscricao) return 'Desconhecido'
    return pedido.tipoTurno === 'teorico' ? inscricao.teorico : inscricao.pratico
    }
</script>

<template>
    <div class="box">
      <div class="search-bar-box">
        <div class="search-bar-wrapper">
          <button class="detalhes-button" @click="gotoNovoPedido"> Novo Pedido</button>
        </div>
      </div>
  
      <div class="container">
        <div class="list">
          <div v-for="pedido in pedidosAluno" :key="pedido.id" class="card">
            <div class="pedido-info">
              <div class="nome">Troca de Turno</div>
              <div>
                Pedido efetuado por: {{ getAlunoNome(pedido.alunoId) }}
              </div>
              <div>
                Turno a alterar: {{ getTurnoAtual(pedido) }}
              </div>
            </div>
  
            <div class="pedido-lado">
              <div class="pedido-uc">UC: {{ getUcNome(pedido.ucId) }}</div>
  
              <div class="estado-tag" :class="{
                pendente: pedido.estado === 'pendente',
                aceite: pedido.estado === 'aceite',
                recusado: pedido.estado === 'recusado'
              }">
                {{ pedido.estado }}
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

  .card{
    width: 100%;
    max-width: 700px;
    margin: 0 auto;
  }

  .search-bar-box {
    width: 100%;
    max-width: 700px;
    margin: 0 auto;
  }
  
  .search-bar-wrapper{
    width: 150px;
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
  .pendente {
    background-color: #0B074D;
  }
  .aceite {
    background-color: #005c2e;
  }
  .recusado {
    background-color: #aa0000;
  }

  .list{
    width: 100%;
    max-width: 750px;
    margin: 0 auto;
  }
</style>
  