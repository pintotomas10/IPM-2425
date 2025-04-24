// save user info while active
import { defineStore } from 'pinia'

export const useLoginStore = defineStore('loginStore', {
    state: () => {
        return {
            user_id: "",
            user_name: "",
            user_password: "",
            user_funcao: ""
        }
    },

    persist: {
        Storage: sessionStorage
    },

    actions: {
        login(user_id, user_name, user_password, user_funcao) {
            this.user_id = user_id
            this.user_name = user_name
            this.user_password = user_password
            this.user_funcao = user_funcao
        },

        logout() {
            this.$patch({
                user_id: "",
                user_name: "",
                user_password: "",
                user_funcao: ""
            })
        }
    }
})