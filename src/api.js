import { createApp } from "vue";
import ApiComponent from './components/api/asdf-dialog.vue'

const injectApi = ()=>{
    const apiRoot = document.createElement('div')
    const apiId = 'asdf-id-'+(new Date().getTime())
    apiRoot.id = apiId
    document.body.appendChild(apiRoot)
    createApp({name:'asdf-api', ...ApiComponent}).mount(`#${apiId}`)
}

const confirm = (question = null) =>{
    if(question === null){
        return
    }

    const options = {
        showCancel: true,
        dialog : question
    }

    return new Promise((resolve, reject)=>{
        document.body.addEventListener('asdf-close-dialog', (event)=>{
            event.detail ? resolve(true) : reject(false)
        }, { once: true } )
        document.body.dispatchEvent( new CustomEvent('asdf-show-dialog', {detail: options}) )
    })
}

const alert = (question = null)=>{
    if(question === null){
        return
    }

    const options = {
        showCancel: false,
        dialog : question
    }

    return new Promise((resolve)=>{
        document.body.addEventListener('asdf-close-dialog', (event)=>{
            resolve( event.detail ) 
        }, { once: true } )
        document.body.dispatchEvent( new CustomEvent('asdf-show-dialog', {detail: options}) )
    })
}

export {injectApi, alert , confirm}