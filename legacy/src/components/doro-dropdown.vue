<template>
    <div class="dropdown">
        <div class="dropdown-trigger" :class="{'open':open}" tabindex="0" ref="trigger" @click="show">
            <slot name="trigger">
                <doro-button>Options</doro-button>
            </slot>
        </div>
        <Teleport to="body">
            <div v-if="open" class="dropdown-menu" ref="menu" :style="style">
                <slot  />
            </div>
        </Teleport>
    </div>
</template>

<script>
import DoroButton from './doro-button.vue';
import debounce from '../utils/Debounce.js'

export default {
    name: 'doro-dropdown',
    components:{
        DoroButton
    },
    props:{
        width:{
            type: Number,
            default: null
        }
    },
    mounted(){
        this.getTriggerPosition()
        window.addEventListener('resize', this.getTriggerPosition)
        document.addEventListener('scroll', this.getTriggerPosition)
        document.addEventListener('click', this.handleGlobalClick)
    },
    beforeUnmount(){
        window.removeEventListener('resize', this.getTriggerPosition)
        document.removeEventListener('scroll', this.getTriggerPosition)
        document.removeEventListener('click', this.handleGlobalClick)
    },
    computed:{
        anchor(){
            if(!this.$refs.trigger){
                return document.body
            }
            if(!this.$refs.trigger.firstChild){
                return this.$refs.trigger
            }
            return  this.$refs.trigger.querySelector('*')            
        },
        dropdownWidth(){
            if(this.width === null){
                return 'auto'
            }
            return this.width+'px'
        },
        style(){
            return {
                '--dropdown-top'  : `${this.positionY}px`,
                '--dropdown-left' : `${this.positionX}px`,
                '--dropdown-width': `${this.dropdownWidth}`
            }
        }
    },
    data(){
        return {
            open: false,
            positionX: 0,
            positionY: 0,
        }
    },
    methods:{
        show(){
            this.getTriggerPosition()
            this.open = true
        },
        close(){
            this.open = false
        },
        getTriggerPosition: debounce(function(){
            const position = this.anchor.getBoundingClientRect()
            this.positionX = position.left + window.scrollX
            this.positionY = position.top + window.scrollY + this.anchor.offsetHeight
        }, 500),
        handleGlobalClick(event){
            const target = event.target
            if(!this.open){
                return
            }
            if(target === this.anchor){
                return
            }
            if(target === this.$refs.menu){
                return
            }
            if( target.closest('.dropdown-menu') === null ){
                this.close()
            }
        }
    }
}
</script>