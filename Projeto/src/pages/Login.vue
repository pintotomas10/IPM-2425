<script setup>
import { ref } from 'vue';
import Axios from 'axios';
import { useRouter } from 'vue-router';
import { useLoginStore } from '../store/store.js';

const router = useRouter();
const loginApp = useLoginStore();

const username = ref('');
const password = ref('');

var loginError = ref(false);

const login = () => {
  Axios.get('http://localhost:3001/users')
    .then(response => {
      const users = response.data;

      const user = users.find(
        user => user.id === username.value && user.pass === password.value
      );

      if (user) {
        // Guarda o user no store
        loginApp.login(user.id, user.nome ?? '', user.pass, user.funcao ?? user.role);

        // Redireciona com base no role/funcao
        if (user.funcao === 'admin' || user.role === 'admin') {
          router.push({ name: 'UC' });
        } else if (user.funcao === 'aluno' || user.role === 'aluno') {
          router.push({ name: 'Horario' });
        } else {
          loginError.value = true;
        }
      } else {
        loginError.value = true;
      }
    })
    .catch(error => {
      console.error('Error logging in:', error);
      loginError.value = true;
    });
};
</script>

<!-- HTML -->
<template>
    <body>
        <div class="icon-header">
            <div class = "icon-box">
                <img class="logo-icon" src="/icons/logo.svg">
            </div>
        </div>
        <div class="container-login">
            <div class="login-box">
            <h1>Login</h1>
            <p>Entre na sua conta</p>
            <hr />
            <div class="input-group">
              <span class="icon">👤</span>
              <input v-model="username" type="text" placeholder="Identificador" />
            </div>
            <div class="input-group">
              <span class="icon">🔑</span>
              <input v-model="password" type="password" placeholder="Password" />
            </div>
              <button @click="login" class="login-button">LOGIN</button>
              <div v-if="loginError" class="login-error">
                <span><strong>Erro:</strong> Credenciais inválidas</span>
                <button class="close-btn" @click="loginError = false">&times;</button>
              </div>
            </div>

        </div>
    </body> 
</template>

<script>
export default {
    name: 'Login'
}
</script>

<style>
.icon-header{
  height: 55px;
  display: flex;
  flex-direction: row;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background-color: #d9d9d9;
}

.icon-box{
  width: 50px;
  margin-left: 20px;
  display: flex;
  align-items: center;
}
.logo-icon{
    margin-left: 8px;
    height: 32px;
}

* {
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}

body {
  margin: 0;
  background-color: #d9d9d9;
  
}

.container-login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.login-box {
  background-color: white;
  padding: 2rem;
  border-radius: 20px;
  box-shadow: 0 5px 10px rgba(0, 0, 0, 0.05);
  text-align: center;
  width: 350px;
}

.login-box h1 {
  margin: 0;
  color: #0B074D;
  font-size: 2rem;
}

.login-box p {
  margin: 0.5rem 0 1rem;
  color: #0B074D;
}

hr {
  border: none;
  border-top: 1px solid #0B074D;
  margin-bottom: 20px;
}

.input-group {
  display: flex;
  align-items: center;
  background-color: #d9d9d9;
  border-radius: 15px;
  padding: 0.75rem;
  margin-bottom: 1rem;
  box-shadow: 0 3px 5px rgba(0,0,0,0.1);
}

.input-group .icon {
  margin-right: 0.5rem;
  font-size: 1.2rem;
}

.input-group input {
  border: none;
  background: transparent;
  flex: 1;
  font-size: 1rem;
  color: black;
  outline: none;
}

.login-button {
  background-color: #0B074D;
  color: white;
  font-weight: bold;
  border: none;
  border-radius: 15px;
  padding: 1rem;
  width: 100%;
  font-size: 1.1rem;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0,0,0,0.2);
  transition: background 0.3s;
}

.login-button:hover {
  background-color: #1a1a66;
}

.login-error {
  position: relative;
  background-color: #fdecea;
  color: #b71c1c;
  border: 1px solid #f5c6cb;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  margin-top: 1rem;
  text-align: left;
  font-size: 0.95rem;
}

.close-btn {
  position: absolute;
  top: 6px;
  right: 10px;
  background: none;
  border: none;
  font-size: 1.2rem;
  font-weight: bold;
  color: #b71c1c;
  cursor: pointer;
}

</style>
