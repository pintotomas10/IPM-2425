import { createWebHistory, createRouter } from "vue-router" 
import { useLoginStore } from './store/store.js'
import Login from './pages/Login.vue'
import UCPage from './pages/pagesDC/UC.vue'
import UCDetalhes from './pages/pagesDC/UCDetalhes.vue'
import HorarioUC from './pages/pagesDC/HorarioUC.vue';
import Alunos from './pages/pagesDC/Alunos.vue';
import AlunosDetalhes from "./pages/pagesDC/AlunosDetalhes.vue";
import EditarTurno from "./pages/pagesDC/EditarTurno.vue";
import EditarSala from "./pages/pagesDC/EditarSala.vue";
import Salas from "./pages/pagesDC/Salas.vue";
import Pedidos from "./pages/pagesDC/Pedidos.vue";
import PedidosDetalhes from "./pages/pagesDC/PedidosDetalhes.vue";
import HorarioAluno from "./pages/pagesDC/HorarioAluno.vue";
import Notificacao from './pages/pagesDC/Notificacao.vue';

import Horario from "./pages/pagesAluno/Horario.vue";
import PedidosAluno from "./pages/pagesAluno/PedidosAluno.vue";
import NovoPedido from "./pages/pagesAluno/NovoPedido.vue";
import UCAluno from "./pages/pagesAluno/UCAluno.vue";
import UCDetalhesAluno from "./pages/pagesAluno/UCDetalhesAluno.vue";


const links = [
    {
        path: "/",
        redirect: "/login"
    },

    {
        path: "/login",     
        name: "Login",     
        component: Login,
    },

    {
        path: "/uc",     
        name: "UC",     
        component: UCPage,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/uc/:id', 
        name: 'UCDetalhes', 
        component: UCDetalhes,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/uc/:id/horarioUC',
        name: 'HorarioUC',
        component: HorarioUC,
        meta: { requiresAuth: true, role: 'admin'}
    },
    {
        path: '/alunos',
        name: 'Alunos',
        component: Alunos,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/alunos/:id',
        name: 'AlunosDetalhes',
        component: AlunosDetalhes,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/alunos/:id/horario-aluno/',
        name: 'HorarioAluno',
        component: HorarioAluno,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/alunos/:id/editar-turno/:ucId/:tipoTurno',
        name: 'EditarTurno',
        component: EditarTurno,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/uc/:ucId/editar-sala/:turnoNome',
        name: 'EditarSala',
        component: EditarSala,
        meta: { requiresAuth: true, role: 'admin' }
    },    
    {
        path: '/salas',
        name: 'Salas',
        component: Salas,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/pedidos',
        name: 'Pedidos',
        component: Pedidos,
        meta: { requiresAuth: true, role: 'admin' }
      },
      {
        path: '/pedidos/:id',
        name: 'PedidosDetalhes',
        component: PedidosDetalhes,
        meta: { requiresAuth: true, role: 'admin' }
      },
      {
        path: '/notificacao',
        name: 'Notificacao',
        component: Notificacao,
        meta: { requiresAuth: true, role: 'admin' }
      },      
      {
        path: '/horario',
        name: 'Horario',
        component: Horario,
        meta: { requiresAuth: true, role: 'aluno' }
      },
      {
        path: '/ucAluno',
        name: 'UCAluno',
        component: UCAluno,
        meta: { requiresAuth: true, role: 'aluno' }
      },
      {
        path: '/pedidosAluno',
        name: 'PedidosAluno',
        component: PedidosAluno,
        meta: { requiresAuth: true, role: 'aluno' }
      },
      {
        path: '/pedidosAluno/novoPedido',
        name: 'NovoPedido',
        component: NovoPedido,
        meta: { requiresAuth: true, role: 'aluno' }
      },
      {
        path: '/ucAluno/:id',
        name: 'UCDetalhesAluno',
        component: UCDetalhesAluno,
        meta: { requiresAuth: true, role: 'aluno' }
      }
      
];

const router = createRouter({   
    history: createWebHistory(),  
     routes: links, 
    })  

    router.beforeEach((to, from, next) => {
        const loginStore = useLoginStore();
        const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
        const allowedRole = to.meta.role;
      
        const isLoggedIn = loginStore.user_id !== "";
        const userRole = loginStore.user_funcao;
      
        if (requiresAuth && !isLoggedIn) {
          next('/login');
        } else if (requiresAuth && allowedRole && userRole !== allowedRole) {
          next('/login');
        } else {
          next();
        }
      });

    router.afterEach((to) => {
        const pageTitle = to.meta.title || to.name || 'Your Default Title';
        document.title = pageTitle;
    });
    
export default router