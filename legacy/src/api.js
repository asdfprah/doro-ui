import { createApp } from "vue";
import ApiComponent from './components/api/doro-dialog.vue'

const injectApi = ()=>{
    const apiRoot = document.createElement('div')
    const apiId = 'doro-id-'+(new Date().getTime())
    apiRoot.id = apiId
    document.body.appendChild(apiRoot)
    createApp({name:'doro-api', ...ApiComponent}).mount(`#${apiId}`)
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
        document.body.addEventListener('doro-close-dialog', (event)=>{
            event.detail ? resolve(true) : reject(false)
        }, { once: true } )
        document.body.dispatchEvent( new CustomEvent('doro-show-dialog', {detail: options}) )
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
        document.body.addEventListener('doro-close-dialog', (event)=>{
            resolve( event.detail ) 
        }, { once: true } )
        document.body.dispatchEvent( new CustomEvent('doro-show-dialog', {detail: options}) )
    })
}

export {injectApi, alert , confirm}