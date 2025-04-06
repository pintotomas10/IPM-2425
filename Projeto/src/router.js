import { createWebHistory, createRouter } from "vue-router" 
import Login from './pages/Login.vue'
import UCPage from './pages/UC.vue'
import UCDetalhes from './pages/UCDetalhes.vue'
import Horario from './pages/Horario.vue';
import Alunos from './pages/Alunos.vue';
import AlunosDetalhes from "./pages/AlunosDetalhes.vue";
import EditarTurno from "./pages/EditarTurno.vue";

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
    },
    {
        path: '/uc/:id', 
        name: 'UCDetalhes', 
        component: UCDetalhes,
    },
    {
        path: '/uc/:id/horario',
        name: 'Horario',
        component: Horario
    },
    {
        path: '/alunos',
        name: 'Alunos',
        component: Alunos
    },
    {
        path: '/alunos/:id',
        name: 'AlunosDetalhes',
        component: AlunosDetalhes
    },
    {
        path: '/alunos/:id/editar-turno/:ucId/:tipoTurno',
        name: 'EditarTurno',
        component: EditarTurno
      }
];

const router = createRouter({   
    history: createWebHistory(),  
     routes: links, 
    })  

    router.afterEach((to) => {
        const pageTitle = to.meta.title || to.name || 'Your Default Title';
        document.title = pageTitle;
    });
    
export default router