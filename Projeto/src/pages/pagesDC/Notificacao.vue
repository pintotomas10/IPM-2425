<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
const router = useRouter();

function irParaPedido(idPedido) {
  router.push(`/pedidos/${idPedido}`);
}


const notificacoes = ref([]);
const notificacoesPendentes = computed(() => {
  return notificacoes.value.filter((notificacao) => notificacao.estado === 'pendente');
});

const notificacoesAceites = computed(() => {
  return notificacoes.value.filter((notificacao) => notificacao.estado === 'aceite' || notificacao.estado === 'recusado');
});

const searchTerm = ref('');

// Carregar notificações ao montar
const ucs = ref([]);

onMounted(async () => {
  const [resPedidos, resUCs] = await Promise.all([
    axios.get('http://localhost:3001/pedidos'),
    axios.get('http://localhost:3001/ucs')  // <-- vai buscar as UCs
  ]);

  notificacoes.value = resPedidos.data;
  ucs.value = resUCs.data;
});

function nomeDaUC(idUC) {
  const uc = ucs.value.find(u => u.id === String(idUC));
  return uc ? uc.nome : 'UC desconhecida';
}



// Função para marcar a notificação como "lida"
const marcarComoLido = (notificacao) => {
  notificacao.lido = true;
  // Aqui você pode fazer uma atualização na API se necessário, para persistir o estado "lido"
  axios.put(`http://localhost:3001/pedidos/${notificacao.id}`, {
    ...notificacao,
    lido: true
  });
};

const mostrarApenasPendentes = ref(false);

const notificacoesFiltradas = computed(() => {
  let lista = notificacoes.value;

  if (mostrarApenasPendentes.value) {
    lista = lista.filter(n => n.estado === 'pendente');
  }

  if (searchTerm.value.trim()) {
    lista = lista.filter(n =>
      String(n.alunoId).toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }

  return lista;
});

function handleNotificacaoClick(notificacao) {
  if (notificacao.estado === 'pendente') {
    irParaPedido(notificacao.id);
    notificacao.lida === true;
  } else {
    marcarComoLido(notificacao);
    notificacao.lida === true;
  }
}


</script>

<template>
  <div>
    <!-- Barra de Notificações -->
    <div class="notificacao-icon">
      <i class="fa fa-bell"></i>
      <!-- Bolinha de notificações pendentes -->
      <span v-if="notificacoesPendentes.length > 0" class="notificacao-bolinha pendente"></span>
      <!-- Bolinha de notificações aceitas -->
      <span v-if="notificacoesAceites.length > 0" class="notificacao-bolinha aceite"></span>
    </div>

    <!-- Conteúdo das Notificações -->
    <div class="box">
      <div class="search-bar-box">
        <label class="filter-checkbox">
         <input type="checkbox" v-model="mostrarApenasPendentes">
          Pendente
        </label>
        <div class="search-bar-wrapper">
          <input type="text" placeholder="🔍 Procurar por aluno" class="search-input" v-model="searchTerm" />
        </div>
      </div>

      <div class="container">
        <div class="list">
          <!-- Notificações Pendentes -->
          <div v-for="notificacao in notificacoesFiltradas" :key="notificacao.id" class="card">
            <div class="nome"> Notificação de pedido de {{ notificacao.alunoId }}</div>
            <div class="info">
              <div><strong>Tipo:</strong> {{ notificacao.tipo }}</div>
              <div><strong>UC:</strong> {{ nomeDaUC(notificacao.ucId) }}</div>
              <div><strong>Estado:</strong> {{ notificacao.estado }}</div>
            </div>
            <button
              class="estado"
              :style="{ backgroundColor: notificacao.estado === 'pendente' ? 'gray' : '#0B074D' }"
              @click="handleNotificacaoClick(notificacao)"
            >
              {{ notificacao.estado === 'pendente' ? 'Pendente' : 'Lido' }}
            </button>
          </div>          
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.estado {
  width: 105px;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: normal;
  font-size: 16px;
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

</style>
