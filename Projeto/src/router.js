import { createWebHistory, createRouter } from "vue-router" 
import Login from './pages/Login.vue'
import UCPage from './pages/UC.vue'
import UCDetalhes from './pages/UCDetalhes.vue'
import Horario from './pages/Horario.vue';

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