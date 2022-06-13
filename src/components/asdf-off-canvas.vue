<template>
    <Teleport  to="body">
        <div class="off-canvas-overlay" :class="{'open':open }" :style="css" @click="$emit('close')">
            <div class="off-canvas" :class="classList">
                <slot></slot>
            </div>
        </div>
    </Teleport>
</template>

<script>
export default {
    name: 'asdf-off-canvas',
    props:{
        open:{
            type: Boolean,
            default: false
        },
        width:{
            type: String,
            default: '300px'
        },
        edge:{
            type: String,
            default: 'left'
        },
        classList:{
            type: String,
            default: ''
        }
    },
    emits:['close'],
    computed:{
        css(){
            return {
                '--off-canvas-width': this.width,
                '--off-canvas-left': this.edge === 'left' ? 0: 'unset',
                '--off-canvas-right': this.edge === 'left' ? 'unset': 0,
                '--off-canvas-transform': this.edge === 'left' ? `-${this.width}`: this.width
            }
        }
    }
}
</script>