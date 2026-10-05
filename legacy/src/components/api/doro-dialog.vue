<template>
    <doro-modal :open="showDialog" @close="reject">
        <div class="d-flex flex-column">
            <div class="d-flex px-100 pt-250 pb-100">
                <p>{{dialog}}</p>
            </div>
            <div class="d-flex flex-row pb-100 px-100">
                <doro-button variation="primary" @click="resolve">Aceptar</doro-button>
                <doro-button v-if="showCancel" variation="light" class="ml-auto mr-0" @click="reject">Cancelar</doro-button>
            </div>
        </div>
    </doro-modal>
</template>

<script>
import doroModal from "../doro-modal.vue"
import doroButton from "../doro-button.vue"
export default {
    components:{
        doroModal,
        doroButton
    },
    mounted(){
        document.body.addEventListener('doro-show-dialog', this.handleOpenDialogEvent)
    },
    beforeUnmount(){
        document.body.removeEventListener('doro-show-dialog', this.handleOpenDialogEvent)
    },
    data(){
        return   {
            showDialog: false,
            showCancel : false,
            dialog: ''
        }
    },
    methods:{
        handleOpenDialogEvent( event ){
            this.shouldReturn = event.detail.showCancel
            this.dialog = event.detail.dialog
            this.showDialog = true
        },
        resolve(){
            const event = new CustomEvent('doro-close-dialog', {detail: true})
            document.body.dispatchEvent(event)
            this.showDialog = false
        },
        reject(){
            const event = new CustomEvent('doro-close-dialog', {detail: false})
            document.body.dispatchEvent(event)
            this.showDialog = false
        }
    }
}
</script>