<template>
    <label @mousedown="handleMouseDown" class="checkbox pos-relative d-flex flex-row" :class="{'checked' : modelValue , 'no-pointer-events op-60': disabled}">
        <div class="checkmark pos-absolute" />
        <span>{{label}}</span>
        <input type="checkbox" v-model="modalValue" class="op-60 pos-absolute" />
    </label>
</template>

<script>
export default {
    name: 'asdf-checkbox',
    props:{
        modelValue:{
            type:Boolean,
            default: false
        },
        disabled:{
            type: Boolean,
            default: false
        },
        label:{
            type: String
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