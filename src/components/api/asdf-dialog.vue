<template>
    <asdf-modal :open="showDialog" @close="reject">
        <div class="d-flex flex-column">
            <div class="d-flex px-100 pt-250 pb-100">
                <p>{{dialog}}</p>
            </div>
            <div class="d-flex flex-row pb-100 px-100">
                <asdf-button variation="primary" @click="resolve">Aceptar</asdf-button>
                <asdf-button v-if="showCancel" variation="light" class="ml-auto mr-0" @click="reject">Cancelar</asdf-button>
            </div>
        </div>
    </asdf-modal>
</template>

<script>
import asdfModal from "../asdf-modal.vue"
import asdfButton from "../asdf-button.vue"
export default {
    components:{
        asdfModal,
        asdfButton
    },
    mounted(){
        document.body.addEventListener('asdf-show-dialog', this.handleOpenDialogEvent)
    },
    beforeUnmount(){
        document.body.removeEventListener('asdf-show-dialog', this.handleOpenDialogEvent)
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
            const event = new CustomEvent('asdf-close-dialog', {detail: true})
            document.body.dispatchEvent(event)
            this.showDialog = false
        },
        reject(){
            const event = new CustomEvent('asdf-close-dialog', {detail: false})
            document.body.dispatchEvent(event)
            this.showDialog = false
        }
    }
}
</script>