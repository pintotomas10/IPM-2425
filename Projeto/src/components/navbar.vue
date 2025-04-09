<script setup>
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

function gotoUC() {
  router.push('/uc');
}

function gotoAlunos() {
  router.push('/alunos');
}

function gotoSalas(){
  router.push('/salas')
}

function gotoPedidos(){
  router.push('/pedidos')
}

function gotoLogin(){
  router.push('/login')
}
</script>

<template>
  <body>
  <header class="header">
    <div class="left-section">
      <div class="logo-box">
        <img class="logo" src="../../public/icons/logo.svg">
      </div>
      <div class = notification-box>
        <img class="notification-logo" src="../../public/icons/notification.svg">
      </div>
    </div>
    <div class="right-section">
      <button @click="gotoUC" :class="{ active: route.path.startsWith('/uc') }">UC</button>
      <button @click="gotoAlunos" :class="{ active: route.path.startsWith('/alunos')}">Alunos</button>
      <button @click="gotoSalas" :class="{ active: route.path.startsWith('/salas') }">Salas</button>
      <button @click="gotoPedidos" :class="{ active: route.path.startsWith('/pedidos') }">Pedidos</button>   
      <div class ="divisor">
        <hr />
        <div @click="gotoLogin" class ="leave-box">
          <img class="leave-icon" src="../../public/icons/leave.svg">
        </div>
      </div>
    </div>
    </header>
    </body>
  </template>
  
  <script>
  </script>
  
  
  <style scoped>
    .header {
    height: 55px;
  
    display: flex;
    flex-direction: row;
    justify-content: space-between;
  
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
  
    background-color: white;
    border-bottom-width: 1px;
    border-bottom-style: solid;
    border-bottom-color: rgb(228, 228, 228);
  }
  
  .left-section {
    display: flex;
    align-items: center;
  }
  
  .notification-box {
    background-color: #d9d9d9;
    padding: 5px;
    border-radius: 10px;
  }

  .logo-box {
    background-color: #d9d9d9;
    margin-left: 24px;
    margin-right: 10px;
    padding: 3px;
    border-radius: 10px;
  }

  .logo {
    height: 24px;
    
  }
  
  .notification-logo {
    height: 20px;
  }
  
  .search-bar {
    flex: 1;
    height: 36px;
    padding-left: 10px;
    font-size: 16px;
    border: 1px solid rgb(192, 192, 192);
    border-radius: 2px;
    box-shadow: inset 1px 2px 3px rgba(0, 0, 0, 0.05);
    width: 0;
  }
  
  .search-bar::placeholder {
    font-size: 16px;
  }
  
  .search-button {
    height: 40px;
    width: 66px;
    background-color: rgb(240, 240, 240);
    border-width: 1px;
    border-style: solid;
    border-color: rgb(192, 192, 192);
    margin-left: -1px;
    margin-right: 10px;
  }
  
  .right-section {
    width: 550px;
    margin-right: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  
  .leave-icon {
    height: 22px;
    background-color: #d9d9d9;
    padding-left: 3px;
    margin-top: 1px;
  }

  .leave-box{
    padding: 5px;
    background-color: #d9d9d9;
    height:35px;
    border-radius:10px;
  }

  .leave-box:hover{  
    cursor: pointer;
  }

  hr {
  margin-top:20px;
  margin-right:10px;
  border:none;
  height: 35px;
  width: 2px;
  border-left: 1px solid black;
  }

  .divisor {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .right-section button{
    width: 90px;
    height: 30px;
    background-color: #d9d9d9;
    border-color: black;
    border-style:solid;
    border-radius: 10px;
    font-weight: bold;
    font-size: 20px;
  }

  .right-section button:hover{
    background-color: #9b9898;
    cursor:pointer;
  }

  .active {
  background-color: #0B074D !important;
  color: white;
  box-shadow: 3px 4px 8px rgba(0, 0, 0, 0.6);
}
  </style>