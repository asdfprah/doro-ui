<template>
    <label @mousedown="handleMouseDown" class="switch pos-relative d-flex flex-row" :class="{ 'switch-on':modelValue , 'no-pointer-events op-60': disabled}">
        <div class="lever" />
        <input type="checkbox" v-model="modalValue" class="op-60 pos-absolute" />
    </label>
</template>

<script>
export default {
    name: 'asdf-switch',
    props:{
        modelValue:{
            type:Boolean,
            default: false
        },
        disabled:{
            type: Boolean,
            default: false
        }
    },
    methods:{
        handleMouseDown(){
            if(this.disabled){
                return
            }
            this.$emit('input', !this.modelValue)
            this.$emit('update:modelValue', !this.modelValue)
        }
    }
}
</script>