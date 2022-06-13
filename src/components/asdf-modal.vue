<template>
    <Teleport to="body">
        <div class="modal-overlay" :class="{'open':open}" :style="css" @click="handleClickOnOverlay">
            <div class="modal" tabindex="0" @keydown.esc="$emit('close')" ref="modal" :class="classList">
                <slot></slot>
            </div>
        </div>
    </Teleport>
</template>

<script>
export default {
    name: 'asdf-modal',
    props:{
        open:{
            type: Boolean,
            default: false
        },
        width:{
            type: String,
            default: '50%'
        },
        zIndex:{
            type: Number,
            default: 9000
        },
        maxHeight:{
            type:String,
            default: '60vh',
        },
        classList:{
            type: String,
            default: ''
        }
    },
    computed:{
        css(){
            return {
                '--modal-width': this.width,
                '--modal-z-index': this.zIndex,
                '--modal-max-height': this.maxHeight
            }
        }
    },
    watch:{
        open(){
            if(this.open){
                this.$refs.modal.focus()
            }
        }
    },
    emits:['close'],
    methods:{
        handleClickOnOverlay(event){
            if(event.target.classList.contains('modal-overlay')){
                this.$emit('close')
            }
        }
    }
}
</script>